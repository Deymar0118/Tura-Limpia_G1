from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, status

from src.dependencies import get_ruta_service
from src.schemas import RolEnum, TokenPayload
from src.schemas.ruta import (
    EstadoRutaEnum,
    RutaCreate,
    RutaPaginadaResponse,
    RutaPuntoCreate,
    RutaPuntoResponse,
    RutaResponse,
    RutaStatusUpdate,
    RutaUpdate,
)
from src.security import limiter, requiere_rol
from src.services.ruta_service import RutaService

ROLES_GESTION_RUTAS = (RolEnum.ADMIN, RolEnum.GERENTE)
ROLES_LECTURA_RUTAS = (
    RolEnum.ADMIN,
    RolEnum.GERENTE,
    RolEnum.PLANIFICADOR,
    RolEnum.TRABAJADOR,
    RolEnum.CIUDADANO,
)

router = APIRouter(
    prefix="/rutas",
    tags=["Rutas"],
)


@router.post(
    "",
    response_model=RutaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar ruta",
)
@limiter.limit("10/minute")
async def registrar_ruta(
    request: Request,
    datos: RutaCreate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.registrar_ruta(datos)


@router.get(
    "",
    response_model=RutaPaginadaResponse,
    summary="Listar rutas",
)
@limiter.limit("30/minute")
async def listar_rutas(
    request: Request,
    estado: EstadoRutaEnum | None = Query(
        default=None,
        description="Filtrar por estado de la ruta (activa o suspendida)",
    ),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=50),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.listar_rutas(
        estado=estado,
        offset=offset,
        limit=limit,
    )


@router.get(
    "/{ruta_id}",
    response_model=RutaResponse,
    summary="Consultar ruta",
)
@limiter.limit("30/minute")
async def obtener_ruta(
    request: Request,
    ruta_id: UUID,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.obtener_ruta(str(ruta_id))


@router.put(
    "/{ruta_id}",
    response_model=RutaResponse,
    summary="Actualizar ruta",
)
@limiter.limit("10/minute")
async def actualizar_ruta(
    request: Request,
    ruta_id: UUID,
    datos: RutaUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.actualizar_ruta(
        str(ruta_id),
        datos,
    )


@router.patch(
    "/{ruta_id}/estado",
    response_model=RutaResponse,
    summary="Activar o suspender ruta",
)
@limiter.limit("10/minute")
async def cambiar_estado_ruta(
    request: Request,
    ruta_id: UUID,
    datos: RutaStatusUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.cambiar_estado(
        str(ruta_id),
        datos,
    )


@router.put(
    "/{ruta_id}/puntos",
    response_model=list[RutaPuntoResponse],
    summary="Guardar o reemplazar puntos del recorrido",
)
@limiter.limit("10/minute")
async def guardar_puntos_ruta(
    request: Request,
    ruta_id: UUID,
    puntos: list[RutaPuntoCreate],
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_RUTAS)),
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.guardar_puntos(
        str(ruta_id),
        puntos,
    )