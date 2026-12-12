from datetime import date
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, status

from src.dependencies import get_programacion_service
from src.schemas import (
    EstadoProgramacionEnum,
    ProgramacionCreate,
    ProgramacionEstadoUpdate,
    ProgramacionPaginadaResponse,
    ProgramacionResponse,
    ProgramacionUpdate,
    RolEnum,
    TokenPayload,
)
from src.security import limiter, requiere_rol
from src.services.programacion_service import ProgramacionService

ROLES_GESTION_PROGRAMACIONES = (RolEnum.ADMIN, RolEnum.GERENTE)
ROLES_LECTURA_PROGRAMACIONES = (
    RolEnum.ADMIN,
    RolEnum.GERENTE,
    RolEnum.PLANIFICADOR,
    RolEnum.TRABAJADOR,
    RolEnum.CIUDADANO,
)

router = APIRouter(
    prefix="/programaciones",
    tags=["Programaciones"],
)


@router.post(
    "",
    response_model=ProgramacionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear programación de ruta",
    description=(
        "Asigna ruta con trazado, vehículo operativo, conductor activo, turno activo, "
        "fecha y días validando disponibilidad y conflictos horarios."
    ),
)
@limiter.limit("10/minute")
async def crear_programacion(
    request: Request,
    datos: ProgramacionCreate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_PROGRAMACIONES)),
    programacion_service: ProgramacionService = Depends(get_programacion_service),
) -> ProgramacionResponse:
    return await programacion_service.crear_programacion(
        datos=datos,
        actor_id=usuario.sub,
    )


@router.get(
    "",
    response_model=ProgramacionPaginadaResponse,
    summary="Listar programaciones de rutas",
    description="Lista programaciones paginadas con filtros opcionales por fecha, estado, ruta, conductor y vehículo.",
)
@limiter.limit("30/minute")
async def listar_programaciones(
    request: Request,
    fecha: date | None = Query(default=None, description="Filtrar por fecha exacta"),
    estado: EstadoProgramacionEnum | None = Query(
        default=None,
        description="Filtrar por estado ('activa', 'cancelada', 'desactivada')",
    ),
    ruta_id: UUID | None = Query(default=None, description="Filtrar por UUID de ruta"),
    conductor_id: UUID | None = Query(default=None, description="Filtrar por UUID de conductor"),
    vehiculo_id: UUID | None = Query(default=None, description="Filtrar por UUID de vehículo"),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_PROGRAMACIONES)),
    programacion_service: ProgramacionService = Depends(get_programacion_service),
) -> ProgramacionPaginadaResponse:
    return await programacion_service.listar_programaciones(
        fecha=fecha,
        estado=estado,
        ruta_id=str(ruta_id) if ruta_id is not None else None,
        conductor_id=str(conductor_id) if conductor_id is not None else None,
        vehiculo_id=str(vehiculo_id) if vehiculo_id is not None else None,
        offset=offset,
        limit=limit,
    )


@router.get(
    "/{programacion_id}",
    response_model=ProgramacionResponse,
    summary="Consultar detalle de programación",
)
@limiter.limit("30/minute")
async def obtener_programacion(
    request: Request,
    programacion_id: UUID,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_PROGRAMACIONES)),
    programacion_service: ProgramacionService = Depends(get_programacion_service),
) -> ProgramacionResponse:
    return await programacion_service.obtener_programacion(str(programacion_id))


@router.put(
    "/{programacion_id}",
    response_model=ProgramacionResponse,
    summary="Actualizar programación de ruta",
)
@limiter.limit("10/minute")
async def actualizar_programacion(
    request: Request,
    programacion_id: UUID,
    datos: ProgramacionUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_PROGRAMACIONES)),
    programacion_service: ProgramacionService = Depends(get_programacion_service),
) -> ProgramacionResponse:
    return await programacion_service.actualizar_programacion(
        programacion_id=str(programacion_id),
        datos=datos,
        actor_id=usuario.sub,
    )


@router.patch(
    "/{programacion_id}/estado",
    response_model=ProgramacionResponse,
    summary="Cambiar estado de programación (activar, cancelar o desactivar)",
)
@limiter.limit("10/minute")
async def cambiar_estado_programacion(
    request: Request,
    programacion_id: UUID,
    datos: ProgramacionEstadoUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_PROGRAMACIONES)),
    programacion_service: ProgramacionService = Depends(get_programacion_service),
) -> ProgramacionResponse:
    return await programacion_service.cambiar_estado(
        programacion_id=str(programacion_id),
        datos=datos,
        actor_id=usuario.sub,
    )
