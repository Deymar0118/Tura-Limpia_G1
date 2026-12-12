import logging

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from src.models.turno import Turno
from src.repository.turno_repository import TurnoRepository
from src.schemas.turno import (
    EstadoTurnoEnum,
    TurnoCreate,
    TurnoEstadoUpdate,
    TurnoPaginadoResponse,
    TurnoResponse,
    TurnoUpdate,
)

logger = logging.getLogger("turalimpia.turno_service")


class TurnoService:
    def __init__(self, turno_repository: TurnoRepository):
        self.turno_repository = turno_repository

    async def crear_turno(self, data: TurnoCreate) -> TurnoResponse:
        try:
            nombre_limpio = data.nombre.strip()
            existente = await self.turno_repository.find_turno_by_nombre(nombre_limpio)
            if existente is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Ya existe un turno registrado con ese nombre",
                )

            turno = Turno(
                nombre=nombre_limpio,
                hora_inicio=data.hora_inicio,
                hora_fin=data.hora_fin,
                descripcion=data.descripcion,
            )
            creado = await self.turno_repository.create_turno(turno)
            logger.info("Turno creado turno_id=%s nombre=%s", creado.id, creado.nombre)
            return self._to_turno_response(creado)
        except HTTPException:
            raise
        except IntegrityError as exc:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de integridad al registrar el turno",
            ) from exc
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al crear turno nombre=%s", data.nombre)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al registrar el turno",
            ) from exc

    async def obtener_turno_por_id(self, turno_id: str) -> TurnoResponse:
        try:
            turno = await self.turno_repository.find_turno_by_id(turno_id)
            if turno is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Turno no encontrado",
                )
            return self._to_turno_response(turno)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al buscar turno_id=%s", turno_id)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar el turno",
            ) from exc

    async def obtener_turno_por_nombre(self, nombre: str) -> TurnoResponse:
        try:
            nombre_limpio = nombre.strip()
            if not nombre_limpio:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Debe proporcionar un nombre de turno válido",
                )

            turno = await self.turno_repository.find_turno_by_nombre(nombre_limpio)
            if turno is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Turno no encontrado",
                )
            return self._to_turno_response(turno)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al buscar turno por nombre=%s", nombre)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar el turno por nombre",
            ) from exc

    async def listar_turnos_paginados(
        self,
        offset: int = 0,
        limit: int = 50,
        estado: EstadoTurnoEnum | None = None,
        is_activo: bool | None = None,
    ) -> TurnoPaginadoResponse:
        if estado is not None and is_activo is not None:
            estado_bool = estado == EstadoTurnoEnum.ACTIVO
            if estado_bool is not is_activo:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Los filtros 'estado' e 'is_activo' son contradictorios",
                )

        filtro_activo = is_activo
        if filtro_activo is None and estado is not None:
            filtro_activo = estado == EstadoTurnoEnum.ACTIVO

        if filtro_activo is not None:
            return await self.listar_turnos_por_estado_paginados(
                is_activo=filtro_activo,
                offset=offset,
                limit=limit,
            )

        try:
            turnos, total = await self.turno_repository.get_all_turnos_paginated(
                offset=offset,
                limit=limit,
            )
            total_seguro = total or 0
            items = [self._to_turno_response(turno) for turno in turnos]
            has_next = (offset + len(items)) < total_seguro

            return TurnoPaginadoResponse(
                items=items,
                total=total_seguro,
                has_next=has_next,
            )
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al listar turnos paginados")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar los turnos",
            ) from exc

    async def listar_turnos_por_estado_paginados(
        self,
        is_activo: bool,
        offset: int = 0,
        limit: int = 50,
    ) -> TurnoPaginadoResponse:
        try:
            turnos, total = await self.turno_repository.get_turnos_by_estado_paginated(
                is_activo=is_activo,
                offset=offset,
                limit=limit,
            )
            total_seguro = total or 0
            items = [self._to_turno_response(turno) for turno in turnos]
            has_next = (offset + len(items)) < total_seguro

            return TurnoPaginadoResponse(
                items=items,
                total=total_seguro,
                has_next=has_next,
            )
        except SQLAlchemyError as exc:
            logger.exception(
                "Error de base de datos al listar turnos por estado is_activo=%s",
                is_activo,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar los turnos por estado",
            ) from exc

    async def actualizar_turno(
        self,
        turno_id: str,
        data: TurnoUpdate,
    ) -> TurnoResponse:
        try:
            turno = await self.turno_repository.find_turno_by_id(turno_id)
            if turno is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Turno no encontrado",
                )

            cambios = data.model_dump(exclude_unset=True)
            if not cambios:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Debe enviar al menos un campo para actualizar",
                )

            for campo_obligatorio in ("nombre", "hora_inicio", "hora_fin"):
                if campo_obligatorio in cambios and cambios[campo_obligatorio] is None:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"El campo '{campo_obligatorio}' no puede ser nulo",
                    )

            if "nombre" in cambios:
                nuevo_nombre = cambios["nombre"].strip()
                if nuevo_nombre.lower() != turno.nombre.strip().lower():
                    duplicado = await self.turno_repository.find_turno_by_nombre(nuevo_nombre)
                    if duplicado is not None:
                        raise HTTPException(
                            status_code=status.HTTP_409_CONFLICT,
                            detail="Ya existe otro turno con ese nombre",
                        )
                cambios["nombre"] = nuevo_nombre

            hora_inicio_final = cambios.get("hora_inicio", turno.hora_inicio)
            hora_fin_final = cambios.get("hora_fin", turno.hora_fin)
            if hora_fin_final <= hora_inicio_final:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="hora_fin debe ser mayor que hora_inicio",
                )

            for campo, valor in cambios.items():
                setattr(turno, campo, valor)

            actualizado = await self.turno_repository.update_turno(turno)
            logger.info("Turno actualizado turno_id=%s", actualizado.id)
            return self._to_turno_response(actualizado)
        except HTTPException:
            raise
        except IntegrityError as exc:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de integridad al actualizar el turno",
            ) from exc
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al actualizar turno_id=%s", turno_id)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al actualizar el turno",
            ) from exc

    async def cambiar_estado_turno(
        self,
        turno_id: str,
        data: TurnoEstadoUpdate,
    ) -> TurnoResponse:
        try:
            turno = await self.turno_repository.find_turno_by_id(turno_id)
            if turno is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Turno no encontrado",
                )

            nuevo_estado = data.resolved_is_active
            if turno.is_active is nuevo_estado:
                estado_texto = "activo" if nuevo_estado else "inactivo"
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"El turno ya se encuentra {estado_texto}",
                )

            turno.is_active = nuevo_estado
            actualizado = await self.turno_repository.update_turno(turno)
            logger.info(
                "Estado de turno actualizado turno_id=%s is_active=%s",
                actualizado.id,
                actualizado.is_active,
            )
            return self._to_turno_response(actualizado)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            logger.exception(
                "Error de base de datos al cambiar estado turno_id=%s",
                turno_id,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al cambiar el estado del turno",
            ) from exc

    @staticmethod
    def _to_turno_response(turno: Turno) -> TurnoResponse:
        return TurnoResponse.model_validate(turno)