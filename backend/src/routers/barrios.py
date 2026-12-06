from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from src.dependencies import get_barrio_service
from src.schemas import (
    BarrioCreate,
    BarrioEstadoUpdate,
    BarrioPaginadoResponse,
    BarrioResponse,
    BarrioUpdate,
    RolEnum,
)
from src.security import requiere_rol
from src.services.barrio_service import BarrioService

router = APIRouter(
    prefix="/barrios",
    tags=["Barrios"],
    dependencies=[
        Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
    ],
)


@router.post(
    "",
    response_model=BarrioResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar barrio",
)
async def registrar_barrio(
    datos: BarrioCreate,
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.registrar_barrio(datos)


@router.get(
    "",
    response_model=BarrioPaginadoResponse,
    summary="Listar barrios",
)
async def listar_barrios(
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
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
async def obtener_barrio(
    barrio_id: UUID,
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.obtener_barrio(str(barrio_id))


@router.put(
    "/{barrio_id}",
    response_model=BarrioResponse,
    summary="Actualizar barrio",
)
async def actualizar_barrio(
    barrio_id: UUID,
    datos: BarrioUpdate,
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.actualizar_barrio(str(barrio_id), datos)


@router.patch(
    "/{barrio_id}/estado",
    response_model=BarrioResponse,
    summary="Activar o desactivar barrio",
)
async def cambiar_estado_barrio(
    barrio_id: UUID,
    datos: BarrioEstadoUpdate,
    barrio_service: BarrioService = Depends(get_barrio_service),
):
    return await barrio_service.cambiar_estado(str(barrio_id), datos)
