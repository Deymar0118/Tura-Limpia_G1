from uuid import UUID

from fastapi import APIRouter, Depends, Query, status

from src.dependencies import get_ruta_service
from src.schemas import RolEnum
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
from src.security import requiere_rol
from src.services.ruta_service import RutaService

router = APIRouter(
    prefix="/rutas",
    tags=["Rutas"],
    dependencies=[
        Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE))
    ],
)


@router.post(
    "",
    response_model=RutaResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar ruta",
)
async def registrar_ruta(
    datos: RutaCreate,
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.registrar_ruta(datos)


@router.get(
    "",
    response_model=RutaPaginadaResponse,
    summary="Listar rutas",
)
async def listar_rutas(
    estado: EstadoRutaEnum | None = Query(
        default=None,
        description="Filtrar por estado de la ruta (activa o suspendida)",
    ),
    offset: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=100),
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
async def obtener_ruta(
    ruta_id: UUID,
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.obtener_ruta(str(ruta_id))


@router.put(
    "/{ruta_id}",
    response_model=RutaResponse,
    summary="Actualizar ruta",
)
async def actualizar_ruta(
    ruta_id: UUID,
    datos: RutaUpdate,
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
async def cambiar_estado_ruta(
    ruta_id: UUID,
    datos: RutaStatusUpdate,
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
async def guardar_puntos_ruta(
    ruta_id: UUID,
    puntos: list[RutaPuntoCreate],
    ruta_service: RutaService = Depends(get_ruta_service),
):
    return await ruta_service.guardar_puntos(
        str(ruta_id),
        puntos,
    )