from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from src.models.barrio import Barrio
from src.repository import BarrioRepository
from src.schemas import (
    BarrioCreate,
    BarrioEstadoUpdate,
    BarrioResponse,
    BarrioUpdate,
    BarrioPaginadoResponse,
)


class BarrioService:
    def __init__(self, barrio_repository: BarrioRepository):
        self.barrio_repository = barrio_repository

    async def registrar_barrio(self, datos: BarrioCreate) -> BarrioResponse:
        existente = await self.barrio_repository.find_barrio_by_nombre(datos.nombre)
        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Ya existe un barrio registrado con ese nombre",
            )

        barrio = Barrio(**datos.model_dump(), is_active=True)

        try:
            barrio = await self.barrio_repository.create_barrio(barrio)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="No se pudo registrar el barrio por un conflicto de integridad",
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al registrar el barrio",
            )

        return BarrioResponse.model_validate(barrio)

    async def listar_barrios(
        self,
        offset: int = 0,
        limit: int = 50,
    ) -> BarrioPaginadoResponse:
        barrios, total = await self.barrio_repository.get_all_barrios_paginated(
            offset=offset,
            limit=limit,
        )

        items = [BarrioResponse.model_validate(b) for b in barrios]

        return BarrioPaginadoResponse(
            items=items,
            total=total,
            has_next=(offset + len(items)) < total,
        )

    async def obtener_barrio(self, barrio_id: str) -> BarrioResponse:
        barrio = await self._obtener_o_404(barrio_id)
        return BarrioResponse.model_validate(barrio)

    async def actualizar_barrio(self, barrio_id: str, datos: BarrioUpdate) -> BarrioResponse:
        barrio = await self._obtener_o_404(barrio_id)
        cambios = datos.model_dump(exclude_unset=True)

        if not cambios:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debe proporcionar al menos un campo para actualizar",
            )

        if "nombre" in cambios:
            if cambios["nombre"] is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El campo nombre no puede ser nulo",
                )
            otro = await self.barrio_repository.find_barrio_by_nombre(cambios["nombre"])
            if otro and otro.id != barrio_id:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ya existe otro barrio registrado con ese nombre",
                )

        nueva_lat = cambios.get("latitud_centro", barrio.latitud_centro)
        nueva_lng = cambios.get("longitud_centro", barrio.longitud_centro)
        if (nueva_lat is None) != (nueva_lng is None):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debes proporcionar tanto latitud_centro como longitud_centro",
            )

        for campo, valor in cambios.items():
            setattr(barrio, campo, valor)

        try:
            barrio = await self.barrio_repository.update_barrio(barrio)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="No se pudo actualizar el barrio por un conflicto de integridad",
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al actualizar el barrio",
            )

        return BarrioResponse.model_validate(barrio)

    async def cambiar_estado(self, barrio_id: str, datos: BarrioEstadoUpdate) -> BarrioResponse:
        barrio = await self._obtener_o_404(barrio_id)
        barrio.is_active = datos.is_active

        try:
            barrio = await self.barrio_repository.update_barrio(barrio)
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al cambiar el estado del barrio",
            )

        return BarrioResponse.model_validate(barrio)

    async def _obtener_o_404(self, barrio_id: str) -> Barrio:
        barrio = await self.barrio_repository.find_barrio_by_id(barrio_id)
        if not barrio:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Barrio no encontrado",
            )
        return barrio
