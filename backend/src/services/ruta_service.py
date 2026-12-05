from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from src.models.ruta import Ruta
from src.repository.ruta_repository import RutaRepository
from src.schemas.ruta import (
    EstadoRutaEnum,
    RutaCreate,
    RutaResponse,
    RutaStatusUpdate,
    RutaUpdate,
)


class RutaService:
    def __init__(self, ruta_repository: RutaRepository):
        self.ruta_repository = ruta_repository

    async def registrar_ruta(
        self,
        datos: RutaCreate,
    ) -> RutaResponse:
        ruta = Ruta(
            **datos.model_dump(),
            estado=EstadoRutaEnum.ACTIVA.value,
        )

        try:
            ruta = await self.ruta_repository.create_ruta(ruta)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="No se pudo registrar la ruta por un conflicto de integridad",
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al registrar la ruta",
            )

        return self._to_ruta_response(ruta)

    async def listar_rutas(
        self,
        estado: EstadoRutaEnum | None = None,
        offset: int = 0,
        limit: int = 50,
    ) -> dict:
        estado_valor = estado.value if estado is not None else None
        rutas, total = await self.ruta_repository.get_rutas_paginated(
            estado=estado_valor,
            offset=offset,
            limit=limit,
        )

        return {
            "items": [
                self._to_ruta_response(ruta)
                for ruta in rutas
            ],
            "total": total,
            "offset": offset,
            "limit": limit,
        }

    async def obtener_ruta(
        self,
        ruta_id: str,
    ) -> RutaResponse:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)

        if not ruta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )

        return self._to_ruta_response(ruta)

    async def actualizar_ruta(
        self,
        ruta_id: str,
        datos: RutaUpdate,
    ) -> RutaResponse:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)

        if not ruta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )

        cambios = datos.model_dump(exclude_unset=True)

        if not cambios:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Debe proporcionar al menos un campo para actualizar",
            )

        for campo_obligatorio in ("nombre", "tipo_servicio"):
            if campo_obligatorio in cambios and cambios[campo_obligatorio] is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"El campo {campo_obligatorio} no puede ser nulo",
                )

        for campo, valor in cambios.items():
            setattr(ruta, campo, valor)

        try:
            ruta = await self.ruta_repository.update_ruta(ruta)
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="No se pudo actualizar la ruta por un conflicto de integridad",
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al actualizar la ruta",
            )

        return self._to_ruta_response(ruta)

    async def cambiar_estado(
        self,
        ruta_id: str,
        datos: RutaStatusUpdate,
    ) -> RutaResponse:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)

        if not ruta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )

        ruta.estado = datos.estado.value

        try:
            ruta = await self.ruta_repository.update_ruta(ruta)
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al cambiar el estado de la ruta",
            )

        return self._to_ruta_response(ruta)

    @staticmethod
    def _to_ruta_response(
        ruta: Ruta,
    ) -> RutaResponse:
        return RutaResponse.model_validate(ruta)
