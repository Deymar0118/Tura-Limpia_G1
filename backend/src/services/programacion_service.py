import logging
from datetime import date

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError, SQLAlchemyError

from src.models.conductor import Conductor
from src.models.programacion import Programacion
from src.models.programacion_dia import ProgramacionDia
from src.models.ruta import Ruta
from src.models.turno import Turno
from src.models.vehiculo import Vehiculo
from src.repository.conductor_repository import ConductorRepository
from src.repository.programacion_repository import ProgramacionRepository
from src.repository.ruta_punto_repository import RutaPuntoRepository
from src.repository.ruta_repository import RutaRepository
from src.repository.turno_repository import TurnoRepository
from src.repository.vehiculo_repository import VehiculoRepository
from src.schemas.programacion import (
    DIAS_SEMANA_DISPLAY,
    EstadoProgramacionEnum,
    ProgramacionCreate,
    ProgramacionEstadoUpdate,
    ProgramacionPaginadaResponse,
    ProgramacionResponse,
    ProgramacionUpdate,
)

logger = logging.getLogger("turalimpia.programacion_service")


class ProgramacionService:
    def __init__(
        self,
        programacion_repository: ProgramacionRepository,
        ruta_repository: RutaRepository,
        ruta_punto_repository: RutaPuntoRepository,
        vehiculo_repository: VehiculoRepository,
        conductor_repository: ConductorRepository,
        turno_repository: TurnoRepository,
    ):
        self.programacion_repository = programacion_repository
        self.ruta_repository = ruta_repository
        self.ruta_punto_repository = ruta_punto_repository
        self.vehiculo_repository = vehiculo_repository
        self.conductor_repository = conductor_repository
        self.turno_repository = turno_repository

    async def _validar_vehiculo_disponible(self, vehiculo_id: str) -> Vehiculo:
        vehiculo = await self.vehiculo_repository.find_vehiculo_by_id(vehiculo_id)
        if vehiculo is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vehículo no encontrado",
            )
        if not vehiculo.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El vehículo seleccionado está inactivo o dado de baja",
            )
        if vehiculo.estado_operativo != "operativo":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"El vehículo seleccionado no está disponible "
                    f"(estado actual: {vehiculo.estado_operativo})"
                ),
            )
        return vehiculo

    async def _validar_conductor_activo(self, conductor_id: str) -> Conductor:
        conductor = await self.conductor_repository.find_by_id(conductor_id)
        if conductor is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conductor no encontrado",
            )
        if not conductor.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El conductor seleccionado está inactivo",
            )
        if conductor.usuario is None or not conductor.usuario.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El usuario asociado al conductor seleccionado está inactivo",
            )
        return conductor

    async def _validar_ruta_y_trazado(self, ruta_id: str) -> Ruta:
        ruta = await self.ruta_repository.find_ruta_by_id(ruta_id)
        if ruta is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Ruta no encontrada",
            )
        if ruta.estado != "activa":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"La ruta seleccionada no está activa (estado actual: {ruta.estado})",
            )
        puntos = ruta.puntos
        if not puntos:
            puntos = await self.ruta_punto_repository.get_by_ruta_id(ruta.id)
        if not puntos:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="La ruta seleccionada no tiene un trazado registrado en el mapa",
            )
        return ruta

    async def _validar_turno_activo(self, turno_id: str) -> Turno:
        turno = await self.turno_repository.find_turno_by_id(turno_id)
        if turno is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Turno no encontrado",
            )
        if not turno.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El turno seleccionado está inactivo",
            )
        return turno

    async def _verificar_conflictos(
        self,
        fecha: date,
        dia_semana_ids: list[str],
        turno: Turno,
        conductor_id: str,
        vehiculo_id: str,
        exclude_programacion_id: str | None = None,
    ) -> None:
        conflictos = await self.programacion_repository.find_conflicting_programaciones(
            fecha=fecha,
            dia_semana_ids=dia_semana_ids,
            hora_inicio=turno.hora_inicio,
            hora_fin=turno.hora_fin,
            conductor_id=conductor_id,
            vehiculo_id=vehiculo_id,
            exclude_programacion_id=exclude_programacion_id,
        )
        if not conflictos:
            return

        mensajes: list[str] = []
        for conflicto in conflictos:
            rango = (
                f"{conflicto.turno.hora_inicio.strftime('%H:%M')}-"
                f"{conflicto.turno.hora_fin.strftime('%H:%M')}"
            )
            referencia = (
                f"programación '{conflicto.nombre}' (ID: {conflicto.id}, "
                f"fecha: {conflicto.fecha}, turno: {conflicto.turno.nombre} {rango})"
            )
            if conflicto.conductor_id == conductor_id:
                mensajes.append(
                    f"El conductor seleccionado ya está ocupado en la {referencia}"
                )
            if conflicto.vehiculo_id == vehiculo_id:
                mensajes.append(
                    f"El vehículo seleccionado ya está ocupado en la {referencia}"
                )

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=". ".join(dict.fromkeys(mensajes)),
        )

    @staticmethod
    def _generar_nombre_programacion(ruta: Ruta, turno: Turno, fecha: date) -> str:
        codigo_ruta = f"{ruta.numero:02d}"
        texto = f"Ruta {codigo_ruta} - {ruta.nombre} | {turno.nombre} ({fecha.isoformat()})"
        return texto[:120]

    async def crear_programacion(
        self,
        datos: ProgramacionCreate,
        actor_id: str,
    ) -> ProgramacionResponse:
        ruta_id = str(datos.ruta_id)
        vehiculo_id = str(datos.vehiculo_id)
        conductor_id = str(datos.conductor_id)
        turno_id = str(datos.turno_id)

        try:
            vehiculo = await self._validar_vehiculo_disponible(vehiculo_id)
            conductor = await self._validar_conductor_activo(conductor_id)
            ruta = await self._validar_ruta_y_trazado(ruta_id)
            turno = await self._validar_turno_activo(turno_id)

            dias_models = await self.programacion_repository.get_dias_by_nombres(datos.dias)
            if len(dias_models) != len(datos.dias):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Uno o más días de la semana especificados no son válidos",
                )

            dia_ids = [d.id for d in dias_models]
            await self._verificar_conflictos(
                fecha=datos.fecha,
                dia_semana_ids=dia_ids,
                turno=turno,
                conductor_id=conductor.id,
                vehiculo_id=vehiculo.id_vehiculo,
            )

            nombre_final = datos.nombre or self._generar_nombre_programacion(
                ruta=ruta,
                turno=turno,
                fecha=datos.fecha,
            )

            programacion = Programacion(
                nombre=nombre_final,
                ruta_id=ruta.id,
                vehiculo_id=vehiculo.id_vehiculo,
                conductor_id=conductor.id,
                turno_id=turno.id,
                fecha=datos.fecha,
                estado=EstadoProgramacionEnum.ACTIVA.value,
                is_active=True,
                observaciones=datos.observaciones,
                created_by=actor_id,
                dias=[ProgramacionDia(dia_semana_id=d.id) for d in dias_models],
            )

            creada = await self.programacion_repository.create_programacion(programacion)
            logger.info(
                "Programación creada programacion_id=%s ruta_id=%s actor_id=%s",
                creada.id,
                creada.ruta_id,
                actor_id,
            )
            return self._to_programacion_response(creada)
        except HTTPException:
            raise
        except IntegrityError as exc:
            await self.programacion_repository.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de integridad al registrar la programación",
            ) from exc
        except SQLAlchemyError as exc:
            await self.programacion_repository.rollback()
            logger.exception("Error de base de datos al crear programación")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al registrar la programación",
            ) from exc

    async def listar_programaciones(
        self,
        fecha: date | None = None,
        estado: EstadoProgramacionEnum | None = None,
        ruta_id: str | None = None,
        conductor_id: str | None = None,
        vehiculo_id: str | None = None,
        offset: int = 0,
        limit: int = 50,
    ) -> ProgramacionPaginadaResponse:
        try:
            estado_valor = estado.value if estado is not None else None
            programaciones, total = await self.programacion_repository.get_programaciones_paginated(
                fecha=fecha,
                estado=estado_valor,
                ruta_id=ruta_id,
                conductor_id=conductor_id,
                vehiculo_id=vehiculo_id,
                offset=offset,
                limit=limit,
            )
            total_seguro = total or 0
            items = [self._to_programacion_response(p) for p in programaciones]
            has_next = (offset + len(items)) < total_seguro

            return ProgramacionPaginadaResponse(
                items=items,
                total=total_seguro,
                offset=offset,
                limit=limit,
                has_next=has_next,
            )
        except SQLAlchemyError as exc:
            logger.exception("Error de base de datos al listar programaciones")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar las programaciones",
            ) from exc

    async def obtener_programacion(self, programacion_id: str) -> ProgramacionResponse:
        try:
            programacion = await self.programacion_repository.find_programacion_by_id(programacion_id)
            if programacion is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Programación no encontrada",
                )
            return self._to_programacion_response(programacion)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            logger.exception(
                "Error de base de datos al consultar programacion_id=%s",
                programacion_id,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar la programación",
            ) from exc

    async def actualizar_programacion(
        self,
        programacion_id: str,
        datos: ProgramacionUpdate,
        actor_id: str,
    ) -> ProgramacionResponse:
        try:
            programacion = await self.programacion_repository.find_programacion_by_id(programacion_id)
            if programacion is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Programación no encontrada",
                )

            cambios = datos.model_dump(exclude_unset=True)
            if not cambios:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Debe proporcionar al menos un campo para actualizar",
                )

            for campo_obligatorio in (
                "ruta_id",
                "vehiculo_id",
                "conductor_id",
                "turno_id",
                "fecha",
                "dias",
            ):
                if campo_obligatorio in cambios and cambios[campo_obligatorio] is None:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"El campo '{campo_obligatorio}' no puede ser nulo",
                    )

            ruta_id_final = str(cambios.get("ruta_id", programacion.ruta_id))
            vehiculo_id_final = str(cambios.get("vehiculo_id", programacion.vehiculo_id))
            conductor_id_final = str(cambios.get("conductor_id", programacion.conductor_id))
            turno_id_final = str(cambios.get("turno_id", programacion.turno_id))
            fecha_final = cambios.get("fecha", programacion.fecha)

            vehiculo = await self._validar_vehiculo_disponible(vehiculo_id_final)
            conductor = await self._validar_conductor_activo(conductor_id_final)
            ruta = await self._validar_ruta_y_trazado(ruta_id_final)
            turno = await self._validar_turno_activo(turno_id_final)

            if "dias" in cambios:
                dias_models = await self.programacion_repository.get_dias_by_nombres(cambios["dias"])
                if len(dias_models) != len(cambios["dias"]):
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail="Uno o más días de la semana especificados no son válidos",
                    )
                dia_ids_final = [d.id for d in dias_models]
            else:
                dias_models = None
                dia_ids_final = [pd.dia_semana_id for pd in programacion.dias]

            if programacion.estado == EstadoProgramacionEnum.ACTIVA.value:
                await self._verificar_conflictos(
                    fecha=fecha_final,
                    dia_semana_ids=dia_ids_final,
                    turno=turno,
                    conductor_id=conductor.id,
                    vehiculo_id=vehiculo.id_vehiculo,
                    exclude_programacion_id=programacion.id,
                )

            programacion.ruta_id = ruta.id
            programacion.vehiculo_id = vehiculo.id_vehiculo
            programacion.conductor_id = conductor.id
            programacion.turno_id = turno.id
            programacion.fecha = fecha_final
            programacion.updated_by = actor_id

            if "nombre" in cambios:
                programacion.nombre = cambios["nombre"] or self._generar_nombre_programacion(
                    ruta=ruta,
                    turno=turno,
                    fecha=fecha_final,
                )

            if "observaciones" in cambios:
                programacion.observaciones = cambios["observaciones"]

            if dias_models is not None:
                if programacion.dias:
                    programacion.dias.clear()
                    await self.programacion_repository.db.flush()
                programacion.dias = [
                    ProgramacionDia(dia_semana_id=d.id) for d in dias_models
                ]

            actualizada = await self.programacion_repository.update_programacion(programacion)
            logger.info(
                "Programación actualizada programacion_id=%s actor_id=%s",
                actualizada.id,
                actor_id,
            )
            return self._to_programacion_response(actualizada)
        except HTTPException:
            raise
        except IntegrityError as exc:
            await self.programacion_repository.rollback()
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Conflicto de integridad al actualizar la programación",
            ) from exc
        except SQLAlchemyError as exc:
            await self.programacion_repository.rollback()
            logger.exception(
                "Error de base de datos al actualizar programacion_id=%s",
                programacion_id,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al actualizar la programación",
            ) from exc

    async def cambiar_estado(
        self,
        programacion_id: str,
        datos: ProgramacionEstadoUpdate,
        actor_id: str,
    ) -> ProgramacionResponse:
        try:
            programacion = await self.programacion_repository.find_programacion_by_id(programacion_id)
            if programacion is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Programación no encontrada",
                )

            if programacion.estado == datos.estado.value:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail=f"La programación ya se encuentra {datos.estado.value}",
                )

            if datos.estado == EstadoProgramacionEnum.ACTIVA:
                vehiculo = await self._validar_vehiculo_disponible(programacion.vehiculo_id)
                conductor = await self._validar_conductor_activo(programacion.conductor_id)
                await self._validar_ruta_y_trazado(programacion.ruta_id)
                turno = await self._validar_turno_activo(programacion.turno_id)
                dia_ids = [pd.dia_semana_id for pd in programacion.dias]
                await self._verificar_conflictos(
                    fecha=programacion.fecha,
                    dia_semana_ids=dia_ids,
                    turno=turno,
                    conductor_id=conductor.id,
                    vehiculo_id=vehiculo.id_vehiculo,
                    exclude_programacion_id=programacion.id,
                )

            programacion.estado = datos.estado.value
            programacion.is_active = datos.estado == EstadoProgramacionEnum.ACTIVA
            programacion.updated_by = actor_id

            actualizada = await self.programacion_repository.update_programacion(programacion)
            logger.info(
                "Estado de programación actualizado programacion_id=%s estado=%s actor_id=%s",
                actualizada.id,
                actualizada.estado,
                actor_id,
            )
            return self._to_programacion_response(actualizada)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            await self.programacion_repository.rollback()
            logger.exception(
                "Error de base de datos al cambiar estado programacion_id=%s",
                programacion_id,
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al cambiar el estado de la programación",
            ) from exc

    @staticmethod
    def _to_programacion_response(programacion: Programacion) -> ProgramacionResponse:
        dias_ordenados = sorted(
            programacion.dias,
            key=lambda pd: pd.dia_semana.numero if pd.dia_semana else 99,
        )
        dias_display = [
            DIAS_SEMANA_DISPLAY.get(pd.dia_semana.nombre, pd.dia_semana.nombre.capitalize())
            for pd in dias_ordenados
            if pd.dia_semana is not None
        ]
        nombre_conductor = (
            programacion.conductor.usuario.nombre
            if programacion.conductor and programacion.conductor.usuario
            else ""
        )
        return ProgramacionResponse(
            id=programacion.id,
            nombre=programacion.nombre,
            ruta_id=programacion.ruta_id,
            codigo_ruta=f"{programacion.ruta.numero:02d}",
            nombre_ruta=programacion.ruta.nombre,
            vehiculo_id=programacion.vehiculo_id,
            placa_vehiculo=programacion.vehiculo.placa,
            conductor_id=programacion.conductor_id,
            nombre_conductor=nombre_conductor,
            turno_id=programacion.turno_id,
            nombre_turno=programacion.turno.nombre,
            hora_inicio=programacion.turno.hora_inicio,
            hora_fin=programacion.turno.hora_fin,
            fecha=programacion.fecha,
            dias=dias_display,
            estado=EstadoProgramacionEnum(programacion.estado),
            is_active=programacion.is_active,
            observaciones=programacion.observaciones,
            created_at=programacion.created_at,
            updated_at=programacion.updated_at,
        )
