from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from src.models.ruta import Ruta
from src.models.ruta_punto import RutaPunto
from src.repository.barrio_repository import BarrioRepository
from src.repository.ruta_punto_repository import RutaPuntoRepository
from src.repository.ruta_repository import RutaRepository
from src.schemas.ruta import (
    EstadoRutaEnum,
    RutaCreate,
    RutaPuntoCreate,
    RutaPuntoResponse,
    RutaResponse,
    RutaStatusUpdate,
    RutaUpdate,
)


class RutaService:
    def __init__(
        self,
        ruta_repository: RutaRepository,
        ruta_punto_repository: RutaPuntoRepository,
        barrio_repository: BarrioRepository,
    ):
        self.ruta_repository = ruta_repository
        self.ruta_punto_repository = ruta_punto_repository
        self.barrio_repository = barrio_repository

    async def _validar_barrios_activos(self, barrio_ids: list[str]) -> None:
        if not barrio_ids:
            return

        unicos = list(dict.fromkeys(barrio_ids))
        barrios = await self.barrio_repository.get_by_ids(unicos)
        ids_activos = {barrio.id for barrio in barrios if barrio.is_active}
        invalidos = set(unicos) - ids_activos

        if invalidos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uno o más barrios asociados no existen o están inactivos",
            )

    async def _construir_puntos(
        self,
        puntos_data: list[RutaPuntoCreate],
        ruta_id: str | None = None,
    ) -> list[RutaPunto]:
        if not puntos_data:
            return []

        ordenes = [punto.orden for punto in puntos_data]
        if len(ordenes) != len(set(ordenes)):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El campo 'orden' no puede repetirse dentro de la misma ruta",
            )

        barrio_ids_puntos = [
            punto.barrio_id
            for punto in puntos_data
            if punto.barrio_id is not None
        ]
        await self._validar_barrios_activos(barrio_ids_puntos)

        puntos_ordenados = sorted(puntos_data, key=lambda punto: punto.orden)
        return [
            RutaPunto(
                ruta_id=ruta_id,
                orden=punto.orden,
                latitud=punto.latitud,
                longitud=punto.longitud,
                tipo_punto=punto.tipo_punto.value,
                barrio_id=punto.barrio_id,
                etiqueta=punto.etiqueta,
            )
            for punto in puntos_ordenados
        ]

    async def registrar_ruta(self, datos: RutaCreate) -> RutaResponse:
        await self._validar_barrios_activos(datos.barrio_ids)
        puntos_models = await self._construir_puntos(datos.puntos)

        payload = datos.model_dump(exclude={"puntos", "barrio_ids"})
        ruta = Ruta(
            **payload,
            estado=EstadoRutaEnum.ACTIVA.value,
            puntos=puntos_models,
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

        return self._to_ruta_response(ruta, barrio_ids_solicitados=datos.barrio_ids)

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
            "items": [self._to_ruta_response(ruta) for ruta in rutas],
            "total": total,
            "offset": offset,
            "limit": limit,
        }

    async def obtener_ruta(self, ruta_id: str) -> RutaResponse:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)

        if not ruta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )

        return self._to_ruta_response(ruta)

    async def actualizar_ruta(self, ruta_id: str, datos: RutaUpdate) -> RutaResponse:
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

        barrio_ids_solicitados: list[str] | None = None
        if "barrio_ids" in cambios:
            if datos.barrio_ids is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El campo barrio_ids no puede ser nulo",
                )
            await self._validar_barrios_activos(datos.barrio_ids)
            barrio_ids_solicitados = datos.barrio_ids
            cambios.pop("barrio_ids")

        if "puntos" in cambios:
            if datos.puntos is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="El campo puntos no puede ser nulo",
                )
            puntos_models = await self._construir_puntos(datos.puntos, ruta_id=ruta.id)
            if ruta.puntos:
                ruta.puntos.clear()
                await self.ruta_repository.db.flush()
            ruta.puntos = puntos_models
            cambios.pop("puntos")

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

        return self._to_ruta_response(ruta, barrio_ids_solicitados=barrio_ids_solicitados)

    async def cambiar_estado(self, ruta_id: str, datos: RutaStatusUpdate) -> RutaResponse:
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

    async def guardar_puntos(
        self,
        ruta_id: str,
        puntos_data: list[RutaPuntoCreate],
    ) -> list[RutaPuntoResponse]:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)
        if not ruta:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )

        puntos_models = await self._construir_puntos(puntos_data, ruta_id=ruta.id)

        try:
            guardados = await self.ruta_punto_repository.replace_by_ruta_id(
                ruta.id,
                puntos_models,
            )
        except IntegrityError:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de integridad al guardar los puntos de la ruta",
            )
        except SQLAlchemyError:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al guardar los puntos de la ruta",
            )

        return [RutaPuntoResponse.model_validate(punto) for punto in guardados]

    @staticmethod
    def _to_ruta_response(
        ruta: Ruta,
        barrio_ids_solicitados: list[str] | None = None,
    ) -> RutaResponse:
        respuesta = RutaResponse.model_validate(ruta)
        if barrio_ids_solicitados is not None:
            respuesta.barrio_ids = barrio_ids_solicitados
        elif ruta.puntos:
            ids_desde_puntos = [
                punto.barrio_id
                for punto in ruta.puntos
                if punto.barrio_id is not None
            ]
            respuesta.barrio_ids = list(dict.fromkeys(ids_desde_puntos))
        return respuesta