from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.repository import (
    UsuarioRepository,
    RolRepository,
    TokenRevocadoRepository,
    PerfilRepository,
    CodigoVerificacionRepository,
    VehiculoRepository,
    RutaRepository,
    BarrioRepository,
    ConductorRepository,
    RutaPuntoRepository,
    TurnoRepository,
    ProgramacionRepository,
)
from src.services import (
    UsuarioService,
    AuthService,
    DashboardService,
    VehiculoService,
    RutaService,
    BarrioService,
    ConductorService,
    TurnoService,
    ProgramacionService,
)


def get_usuario_service(
    db: AsyncSession = Depends(get_db),
) -> UsuarioService:
    usuario_repo = UsuarioRepository(db)
    perfil_repo = PerfilRepository(db)
    rol_repo = RolRepository(db)
    return UsuarioService(
        usuario_repository=usuario_repo,
        perfil_repository=perfil_repo,
        rol_repository=rol_repo,
    )

def get_auth_service(db: AsyncSession = Depends(get_db)) -> AuthService:
    usuario_repo = UsuarioRepository(db)
    rol_repo = RolRepository(db)
    perfil_repo = PerfilRepository(db)
    token_revocado_repo = TokenRevocadoRepository(db)
    codigo_Verificacion_repo = CodigoVerificacionRepository(db)

    return AuthService(
        usuario_repository=usuario_repo,
        rol_repository=rol_repo,
        perfil_repository=perfil_repo,
        token_revocado_repository=token_revocado_repo,
        codigo_verificacion_repository=codigo_Verificacion_repo
    )

def get_dashboard_service(
    db: AsyncSession = Depends(get_db),
) -> DashboardService:
    usuario_repo = UsuarioRepository(db)
    vehiculo_repo = VehiculoRepository(db)

    return DashboardService(
        usuario_repository=usuario_repo,
        vehiculo_repository=vehiculo_repo,
    )

def get_vehiculo_service(
    db: AsyncSession = Depends(get_db),
) -> VehiculoService:
    vehiculo_repo = VehiculoRepository(db)

    return VehiculoService(
        vehiculo_repository=vehiculo_repo
    )

def get_ruta_service(
    db: AsyncSession = Depends(get_db),
) -> RutaService:
    ruta_repo = RutaRepository(db)
    barrio_repo = BarrioRepository(db)
    ruta_punto_repo = RutaPuntoRepository(db)

    return RutaService(
        ruta_repository=ruta_repo,
        barrio_repository=barrio_repo,
        ruta_punto_repository=ruta_punto_repo
    )

def get_barrio_service(
    db: AsyncSession = Depends(get_db),
) -> BarrioService:
    barrio_repo = BarrioRepository(db)

    return BarrioService(
        barrio_repository=barrio_repo
    )

def get_conductor_service(db: AsyncSession = Depends(get_db)) -> ConductorService:
    conductor_repository = ConductorRepository(db)
    usuario_repository = UsuarioRepository(db)
    return ConductorService(
        conductor_repository=conductor_repository,
        usuario_repository=usuario_repository,
    )

def get_turno_service(db: AsyncSession = Depends(get_db)) -> TurnoService:
    return TurnoService(
        turno_repository=TurnoRepository(db)
    )

def get_programacion_service(db: AsyncSession = Depends(get_db)) -> ProgramacionService:
    return ProgramacionService(
        programacion_repository=ProgramacionRepository(db),
        ruta_repository=RutaRepository(db),
        ruta_punto_repository=RutaPuntoRepository(db),
        vehiculo_repository=VehiculoRepository(db),
        conductor_repository=ConductorRepository(db),
        turno_repository=TurnoRepository(db),
    )
