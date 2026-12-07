from uuid import UUID

from fastapi import APIRouter, Depends, Query, Request, status

from src.dependencies import get_barrio_service
from src.schemas import (
    BarrioCreate,
    BarrioEstadoUpdate,
    BarrioPaginadoResponse,
    BarrioResponse,
    BarrioUpdate,
    RolEnum,
    TokenPayload,
)
from src.security import limiter, requiere_rol
from src.services.barrio_service import BarrioService

ROLES_GESTION_BARRIOS = (RolEnum.ADMIN, RolEnum.GERENTE)
ROLES_LECTURA_BARRIOS = (
    RolEnum.ADMIN,
    RolEnum.GERENTE,
    RolEnum.PLANIFICADOR,
    RolEnum.TRABAJADOR,
    RolEnum.CIUDADANO,
)

router = APIRouter(
    prefix="/barrios",
    tags=["Barrios"],
)


@router.post(
    "",
    response_model=BarrioResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar barrio",
)
@limiter.limit("10/minute")
async def registrar_barrio(
    request: Request,
    datos: BarrioCreate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_BARRIOS)),
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.registrar_barrio(datos)


@router.get(
    "",
    response_model=BarrioPaginadoResponse,
    summary="Listar barrios",
)
@limiter.limit("30/minute")
async def listar_barrios(
    request: Request,
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=50),
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_BARRIOS)),
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.listar_barrios(
        offset=offset,
        limit=limit,
    )


@router.get(
    "/{barrio_id}",
    response_model=BarrioResponse,
    summary="Consultar barrio",
)
@limiter.limit("30/minute")
async def obtener_barrio(
    request: Request,
    barrio_id: UUID,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_LECTURA_BARRIOS)),
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.obtener_barrio(str(barrio_id))


@router.put(
    "/{barrio_id}",
    response_model=BarrioResponse,
    summary="Actualizar barrio",
)
@limiter.limit("10/minute")
async def actualizar_barrio(
    request: Request,
    barrio_id: UUID,
    datos: BarrioUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_BARRIOS)),
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.actualizar_barrio(str(barrio_id), datos)


@router.patch(
    "/{barrio_id}/estado",
    response_model=BarrioResponse,
    summary="Activar o desactivar barrio",
)
@limiter.limit("10/minute")
async def cambiar_estado_barrio(
    request: Request,
    barrio_id: UUID,
    datos: BarrioEstadoUpdate,
    usuario: TokenPayload = Depends(requiere_rol(*ROLES_GESTION_BARRIOS)),
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.cambiar_estado(str(barrio_id), datos)
