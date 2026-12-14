
import logging
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone

from fastapi import (
    FastAPI,
    Request,
    Response,
    Depends,
    HTTPException,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi.errors import RateLimitExceeded
from sqlalchemy import text, delete, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.middleware.audit import AuditMiddleware
from src.schemas.auth import RolEnum
from src.core.config import get_settings
from src.core.database import crear_tablas, AsyncSessionLocal, get_db

from src.security import (
    limiter,
    hashear_password,
)

from src.models.usuario import Usuario
from src.models.token_revocado import TokenRevocado
from src.models.rol import Rol
from src.models.perfil import Perfil
from src.models.dia_semana import DiaSemana

from src.routers.auth import router as auth_router
from src.routers.dashboard import router as dashboard_router
from src.routers.vehiculos import router as vehiculos_router
from src.routers.rutas import router as rutas_router
from src.routers.barrios import router as barrios_router
from src.routers.usuarios import router as usuarios_router
from src.routers.conductor import router as conductor_router
from src.routers.turno import router as turno_router
from src.routers.programaciones import router as programaciones_router


logger = logging.getLogger("turalimpia.main")
settings = get_settings()


async def purgar_tokens_expirados():
    async with AsyncSessionLocal() as session:
        resultado = await session.execute(
            delete(TokenRevocado).where(
                TokenRevocado.expira_en < datetime.now(timezone.utc)
            )
        )
        await session.commit()
        return resultado.rowcount


DIAS_SEMANA_BASE = (
    (1, "lunes"),
    (2, "martes"),
    (3, "miercoles"),
    (4, "jueves"),
    (5, "viernes"),
    (6, "sabado"),
    (7, "domingo"),
)


async def inicializar_roles() -> None:
    """Verifica e inserta los roles base del sistema si aún no existen en la BD."""
    async with AsyncSessionLocal() as session:
        async with session.begin():
            for rol_enum in RolEnum:
                stmt = select(Rol).where(
                    Rol.nombre == rol_enum.value
                )
                result = await session.execute(stmt)
                rol_existente = result.scalar_one_or_none()

                if not rol_existente:
                    nuevo_rol = Rol(nombre=rol_enum.value)
                    session.add(nuevo_rol)
                    print(
                        f"-> Rol creado automáticamente: {rol_enum.value}"
                    )


async def inicializar_dias_semana() -> None:
    """Verifica e inserta los 7 días base de la semana si aún no existen en la BD."""
    async with AsyncSessionLocal() as session:
        async with session.begin():
            existentes = set((await session.execute(select(DiaSemana.nombre))).scalars().all())
            for numero, nombre in DIAS_SEMANA_BASE:
                if nombre in existentes:
                    continue
                session.add(
                    DiaSemana(
                        id=str(uuid.uuid5(uuid.NAMESPACE_DNS, f"turalimpia.dia.{nombre}")),
                        nombre=nombre,
                        numero=numero,
                    )
                )


async def crear_admin_inicial():
    if not all([
        settings.admin_email,
        settings.admin_password,
        settings.admin_nombre,
    ]):
        return

    async with AsyncSessionLocal() as session:
        async with session.begin():
            usuario_existente = (
                await session.execute(
                    select(Usuario.id).where(
                        Usuario.email == settings.admin_email
                    )
                )
            ).scalar_one_or_none()

            if usuario_existente:
                return

            rol_admin = (
                await session.execute(
                    select(Rol).where(
                        Rol.nombre == RolEnum.ADMIN.value
                    )
                )
            ).scalar_one_or_none()

            if not rol_admin:
                rol_admin = Rol(nombre=RolEnum.ADMIN.value)
                session.add(rol_admin)
                await session.flush()

            admin = Usuario(
                nombre=settings.admin_nombre,
                email=settings.admin_email,
                password_hash=hashear_password(
                    settings.admin_password
                ),
                is_active=True,
                email_verified=True,
                email_verified_at=datetime.now(timezone.utc),
            )

            session.add(admin)
            await session.flush()

            session.add(
                Perfil(
                    usuario_id=admin.id,
                    rol_id=rol_admin.id,
                )
            )

            logging.getLogger("tura_limpia").info(
                "Admin inicial y perfil creados con éxito: %s",
                settings.admin_email,
            )


@asynccontextmanager
async def lifespan(app: FastAPI):
    log = logging.getLogger("turalimpia.startup")

    try:
        if settings.es_produccion:

            log.info("Validando credenciales de entorno de producción...")
            settings.validar_produccion()

            log.info("Verificando conexión con la base de datos..." )

            async with AsyncSessionLocal() as session:
                await session.execute(text("SELECT 1"))

            log.info("Conexión con la base de datos establecida.")

        else:
            log.info("Creando tablas...")
            await crear_tablas()

        eliminados = await purgar_tokens_expirados()

        if eliminados:
            log.info(
                "Tokens expirados purgados: %d",
                eliminados,
            )

        await inicializar_roles()
        await inicializar_dias_semana()
        await crear_admin_inicial()

        log.info("Startup completo.")

    except Exception as e:
        logger.error(
            "Error crítico en el arranque del servidor: %s",
            e,
            exc_info=True,
        )
        raise

    yield

    logger.info("Apagando servidor TuraLimpia API...")


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "API REST para el Sistema de Gestión y Optimización de la Recolección "
        "y Transporte de Residuos Sólidos en Buenaventura (TuraLimpia)."
    ),
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.state.limiter = limiter


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(
    request: Request,
    exc: RateLimitExceeded,
):
    return JSONResponse(
        status_code=429,
        content={
            "detail": "Demasiadas solicitudes, intenta más tarde"
        },
    )


# Configuración de políticas de origen cruzado (CORS)
origins = [
    origin.strip()
    for origin in settings.allowed_origins.split(",")
    if origin.strip()
]

# Orígenes permitidos para desarrollo local.
# No se agregan automáticamente en producción.
if not settings.es_produccion:
    origins.extend([
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ])

# Eliminar posibles orígenes duplicados.
origins = list(dict.fromkeys(origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=[
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS",
    ],
    allow_headers=[
        "Authorization",
        "Content-Type",
    ],
)

app.add_middleware(AuditMiddleware)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    """Inyecta cabeceras de seguridad HTTP a todas las respuestas."""
    response: Response = await call_next(request)

    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "0"
    response.headers["Referrer-Policy"] = (
        "strict-origin-when-cross-origin"
    )

    if settings.es_produccion:
        response.headers["Strict-Transport-Security"] = (
            "max-age=63072000; includeSubDomains"
        )

    return response


# Registro de routers
app.include_router(auth_router)
app.include_router(dashboard_router)
app.include_router(vehiculos_router)
app.include_router(rutas_router)
app.include_router(barrios_router)
app.include_router(usuarios_router)
app.include_router(conductor_router)
app.include_router(turno_router)
app.include_router(programaciones_router)


@app.get("/", tags=["Root"])
async def root():
    """Ruta raíz de confirmación de estado de la API."""
    return {
        "app": settings.app_name,
        "version": settings.app_version,
        "docs": "/docs",
        "status": "active",
    }


@app.get("/healthcheck", tags=["Health"])
async def healthcheck(
    db: AsyncSession = Depends(get_db),
):
    """Evalúa la conectividad en tiempo real con PostgreSQL."""
    try:
        await db.execute(text("SELECT 1"))

        return {
            "status": "ok",
            "database": "connected",
            "app": settings.app_name,
            "version": settings.app_version,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=(
                f"Error de conexión con PostgreSQL: {str(e)}"
            ),
        )
