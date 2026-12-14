from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, status

from src.dependencies import get_turno_service
from src.schemas import (
    EstadoTurnoEnum,
    RolEnum,
    TokenPayload,
    TurnoCreate,
    TurnoEstadoUpdate,
    TurnoPaginadoResponse,
    TurnoResponse,
    TurnoUpdate,
)
from src.security import limiter, requiere_rol
from src.services import TurnoService

ROLES_LECTURA_GENERAL = (
    RolEnum.ADMIN,
    RolEnum.GERENTE,
    RolEnum.PLANIFICADOR,
    RolEnum.TRABAJADOR,
    RolEnum.CIUDADANO,
)
ROLES_GESTION_TURNOS = (
    RolEnum.ADMIN,
    RolEnum.GERENTE,
    RolEnum.PLANIFICADOR,
)

router = APIRouter(prefix="/turnos", tags=["Turnos"])


@router.post(
    "",
    response_model=TurnoResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear turno",
    description="Crea un turno operativo con hora de inicio y fin. Solo accesible para ADMIN, GERENTE y PLANIFICADOR.",
    responses={
        201: {"description": "Turno creado correctamente"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN, GERENTE y PLANIFICADOR"},
        409: {"description": "Ya existe un turno con ese nombre"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def crear_turno(
    request: Request,
    data: TurnoCreate,
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_TURNOS)),
) -> TurnoResponse:
    return await turno_service.crear_turno(data=data)


@router.get(
    "",
    response_model=TurnoPaginadoResponse,
    summary="Listar todos los turnos",
    description="Retorna la lista paginada de turnos registrados. Accesible para todos los roles.",
    responses={
        200: {"description": "Lista paginada de turnos"},
        401: {"description": "Token invalido o expirado"},
        429: {"description": "Limite de solicitudes excedido (30/min)"},
    },
)
@limiter.limit("30/minute")
async def listar_turnos(
    request: Request,
    estado: EstadoTurnoEnum | None = Query(
        default=None,
        description="Filtrar por estado ('activo' o 'inactivo')",
    ),
    is_activo: bool | None = Query(
        default=None,
        description="Filtrar por estado activo (true) o inactivo (false)",
    ),
    offset: int = Query(default=0, ge=0, description="Registros a saltar"),
    limit: int = Query(default=50, ge=1, le=200, description="Cantidad maxima de resultados"),
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_GENERAL)),
) -> TurnoPaginadoResponse:
    return await turno_service.listar_turnos_paginados(
        offset=offset,
        limit=limit,
        estado=estado,
        is_activo=is_activo,
    )


@router.get(
    "/estado",
    response_model=TurnoPaginadoResponse,
    summary="Listar turnos por estado activo/inactivo",
    description="Retorna la lista paginada de turnos filtrada por is_activo. Accesible para todos los roles.",
    responses={
        200: {"description": "Lista paginada de turnos filtrada por estado"},
        401: {"description": "Token invalido o expirado"},
        429: {"description": "Limite de solicitudes excedido (30/min)"},
    },
)
@limiter.limit("30/minute")
async def listar_turnos_por_estado(
    request: Request,
    is_activo: bool = Query(..., description="Filtrar por estado activo (true) o inactivo (false)"),
    offset: int = Query(default=0, ge=0, description="Registros a saltar"),
    limit: int = Query(default=50, ge=1, le=200, description="Cantidad maxima de resultados"),
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_GENERAL)),
) -> TurnoPaginadoResponse:
    return await turno_service.listar_turnos_por_estado_paginados(
        is_activo=is_activo,
        offset=offset,
        limit=limit,
    )


@router.get(
    "/buscar/nombre",
    response_model=TurnoResponse,
    summary="Buscar turno por nombre",
    description="Busca un turno por su nombre exacto. Solo accesible para ADMIN, GERENTE y PLANIFICADOR.",
    responses={
        200: {"description": "Turno encontrado"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN, GERENTE y PLANIFICADOR"},
        404: {"description": "Turno no encontrado"},
        429: {"description": "Limite de solicitudes excedido (30/min)"},
    },
)
@limiter.limit("30/minute")
async def buscar_turno_por_nombre(
    request: Request,
    nombre: str = Query(..., min_length=1, max_length=60, description="Nombre del turno"),
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_TURNOS)),
) -> TurnoResponse:
    return await turno_service.obtener_turno_por_nombre(nombre=nombre)


@router.get(
    "/{turno_id}",
    response_model=TurnoResponse,
    summary="Buscar turno por ID",
    description="Obtiene un turno por su ID. Solo accesible para ADMIN, GERENTE y PLANIFICADOR.",
    responses={
        200: {"description": "Turno encontrado"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN, GERENTE y PLANIFICADOR"},
        404: {"description": "Turno no encontrado"},
        429: {"description": "Limite de solicitudes excedido (30/min)"},
    },
)
@limiter.limit("30/minute")
async def obtener_turno_por_id(
    request: Request,
    turno_id: UUID,
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_TURNOS)),
) -> TurnoResponse:
    return await turno_service.obtener_turno_por_id(turno_id=str(turno_id))


@router.put(
    "/{turno_id}",
    response_model=TurnoResponse,
    summary="Actualizar turno",
    description="Actualiza los datos de un turno existente. Solo accesible para ADMIN, GERENTE y PLANIFICADOR.",
    responses={
        200: {"description": "Turno actualizado correctamente"},
        400: {"description": "Datos invalidos o sin cambios"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN, GERENTE y PLANIFICADOR"},
        404: {"description": "Turno no encontrado"},
        409: {"description": "Nombre de turno duplicado"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def actualizar_turno(
    request: Request,
    turno_id: UUID,
    data: TurnoUpdate,
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_TURNOS)),
) -> TurnoResponse:
    return await turno_service.actualizar_turno(turno_id=str(turno_id), data=data)


@router.patch(
    "/{turno_id}/estado",
    response_model=TurnoResponse,
    summary="Activar o desactivar turno",
    description="Cambia el estado is_active de un turno sin eliminarlo. Solo accesible para ADMIN, GERENTE y PLANIFICADOR.",
    responses={
        200: {"description": "Estado del turno actualizado correctamente"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN, GERENTE y PLANIFICADOR"},
        404: {"description": "Turno no encontrado"},
        409: {"description": "El turno ya tiene ese estado"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def cambiar_estado_turno(
    request: Request,
    turno_id: UUID,
    data: TurnoEstadoUpdate,
    turno_service: TurnoService = Depends(get_turno_service),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_TURNOS)),
) -> TurnoResponse:
    return await turno_service.cambiar_estado_turno(turno_id=str(turno_id), data=data)