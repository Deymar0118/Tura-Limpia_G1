from fastapi import APIRouter, Depends, status,  Query, Request

from src.security import (
    limiter,
    requiere_rol,
)
from src.models import Usuario
from src.repository import ConductorRepository, UsuarioRepository
from src.dependencies import get_conductor_service
from src.schemas import (
    ConductorRequest, 
    ConductorResponse,
    TokenPayload,
    RolEnum,
    ConductorPaginadoResponse,
    ConductorEstadoUpdate,
    )
from src.services import ConductorService

router = APIRouter(
    prefix="/conductores",
    tags=["Conductores"],
)

@router.post(
    "",
    response_model=ConductorResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Asignar Trabajador como conductor",
    description="Se asigna un trabajador como concudtor. Solo accesible para ADMIN y GERENTE.",
    responses={
        201: {"description": "Trabajador asignado como conductor correctamene"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        409: {"description": "El usuario esta desativado, el numero licencia o de documento ya fue registrada"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def registrar_conductor(
    request: Request,
    data: ConductorRequest,
    conductor_service: ConductorService = Depends(get_conductor_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> ConductorResponse:
    return await conductor_service.registrar_conductor(data=data, actor_id=usuario.sub)

@router.put(
    "/{conductor_id}",
    response_model=ConductorResponse,
    status_code=status.HTTP_200_OK,
    summary="Actualizar conductor",
    description="Actualiza los datos de un conductor registrado. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Conductor actualizado correctamente"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        404: {"description": "El conductor o usuario objetivo no fue encontrado"},
        409: {"description": "El conductor o usuario esta inactivo, o el numero de licencia o documento ya fue registrado"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def actualizar_conductor(
    request: Request,
    conductor_id: str,
    data: ConductorRequest,
    conductor_service: ConductorService = Depends(get_conductor_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> ConductorResponse:
    return await conductor_service.actualizar_conductor(
        conductor_id=conductor_id,
        data=data,
        actor_id=usuario.sub,
    )

@router.get(
    "/{conductor_id}",
    response_model=ConductorResponse,
    status_code=status.HTTP_200_OK,
    summary="Consultar conductor por ID",
    description="Obtiene la información de un conductor por su ID. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Conductor encontrado correctamente"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        404: {"description": "El conductor no fue encontrado"},
        429: {"description": "Limite de solicitudes excedido (30/min)"},
    },
)
@limiter.limit("30/minute")
async def obtener_conductor_por_id(
    request: Request,
    conductor_id: str,
    conductor_service: ConductorService = Depends(get_conductor_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> ConductorResponse:
    return await conductor_service.obtener_conductor_por_id(
        conductor_id=conductor_id,
        actor_id=usuario.sub,
    )

@router.get(
    "",
    response_model=ConductorPaginadoResponse,
    status_code=status.HTTP_200_OK,
    summary="Listar todos los conductores",
    description="Retorna la lista paginada de conductores registrados. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Lista paginada de conductores"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def listar_conductores(
    request: Request,
    offset: int = Query(default=0, ge=0, description="Registros a saltar"),
    limit: int = Query(default=50, ge=1, le=200, description="Cantidad maxima de resultados"),
    conductor_service: ConductorService = Depends(get_conductor_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> ConductorPaginadoResponse:
    return await conductor_service.listar_conductores_paginados(
        offset=offset,
        limit=limit,
    )

@router.patch(
    "/{conductor_id}/estado",
    response_model=ConductorResponse,
    status_code=status.HTTP_200_OK,
    summary="Cambiar estado del conductor",
    description="Activa o desactiva un conductor registrado. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Estado del conductor actualizado correctamente"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        404: {"description": "El conductor no fue encontrado"},
        409: {"description": "El conductor ya tiene ese estado"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def cambiar_estado_conductor(
    request: Request,
    conductor_id: str,
    data: ConductorEstadoUpdate,
    conductor_service: ConductorService = Depends(get_conductor_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> ConductorResponse:
    return await conductor_service.cambiar_estado_conductor(
        conductor_id=conductor_id,
        data=data,
        actor_id=usuario.sub,
    )
