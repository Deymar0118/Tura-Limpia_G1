import uuid
from datetime import date, time

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from src.models.conductor import Conductor
from src.models.dia_semana import DiaSemana
from src.models.programacion import Programacion
from src.models.programacion_dia import ProgramacionDia
from src.models.turno import Turno

DIAS_SEMANA_SEED = {
    "lunes": 1,
    "martes": 2,
    "miercoles": 3,
    "jueves": 4,
    "viernes": 5,
    "sabado": 6,
    "domingo": 7,
}


class ProgramacionRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    @staticmethod
    def _base_query():
        return select(Programacion).options(
            joinedload(Programacion.ruta),
            joinedload(Programacion.vehiculo),
            joinedload(Programacion.conductor).joinedload(Conductor.usuario),
            joinedload(Programacion.turno),
            selectinload(Programacion.dias).selectinload(ProgramacionDia.dia_semana),
        )

    async def get_dias_by_nombres(self, nombres: list[str]) -> list[DiaSemana]:
        stmt = select(DiaSemana).where(DiaSemana.nombre.in_(nombres))
        result = await self.db.execute(stmt)
        existentes = {d.nombre: d for d in result.scalars().all()}

        faltantes = [n for n in nombres if n not in existentes and n in DIAS_SEMANA_SEED]
        if faltantes:
            for nombre in faltantes:
                nuevo = DiaSemana(
                    id=str(uuid.uuid5(uuid.NAMESPACE_DNS, f"turalimpia.dia.{nombre}")),
                    nombre=nombre,
                    numero=DIAS_SEMANA_SEED[nombre],
                )
                self.db.add(nuevo)
                existentes[nombre] = nuevo
            await self.db.flush()

        return [existentes[n] for n in nombres if n in existentes]

    async def create_programacion(self, programacion: Programacion) -> Programacion:
        self.db.add(programacion)
        await self.db.commit()
        cargada = await self.find_programacion_by_id(programacion.id)
        return cargada if cargada is not None else programacion

    async def find_programacion_by_id(self, programacion_id: str) -> Programacion | None:
        stmt = self._base_query().where(Programacion.id == programacion_id)
        result = await self.db.execute(stmt)
        return result.unique().scalar_one_or_none()

    async def get_programaciones_paginated(
        self,
        fecha: date | None = None,
        estado: str | None = None,
        ruta_id: str | None = None,
        conductor_id: str | None = None,
        vehiculo_id: str | None = None,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[list[Programacion], int]:
        filtros = []
        if fecha is not None:
            filtros.append(Programacion.fecha == fecha)
        if estado is not None:
            filtros.append(Programacion.estado == estado)
        if ruta_id is not None:
            filtros.append(Programacion.ruta_id == ruta_id)
        if conductor_id is not None:
            filtros.append(Programacion.conductor_id == conductor_id)
        if vehiculo_id is not None:
            filtros.append(Programacion.vehiculo_id == vehiculo_id)

        count_stmt = select(func.count()).select_from(Programacion)
        stmt = self._base_query().join(Programacion.turno)

        if filtros:
            count_stmt = count_stmt.where(*filtros)
            stmt = stmt.where(*filtros)

        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar_one()

        stmt = (
            stmt.order_by(
                Programacion.fecha.desc(),
                Turno.hora_inicio.asc(),
                Programacion.created_at.desc(),
            )
            .offset(offset)
            .limit(limit)
        )

        result = await self.db.execute(stmt)
        return list(result.unique().scalars().all()), total

    async def find_conflicting_programaciones(
        self,
        fecha: date,
        dia_semana_ids: list[str],
        hora_inicio: time,
        hora_fin: time,
        conductor_id: str,
        vehiculo_id: str,
        exclude_programacion_id: str | None = None,
    ) -> list[Programacion]:
        condicion_dia_fecha = Programacion.fecha == fecha
        if dia_semana_ids:
            condicion_dia_fecha = or_(
                Programacion.fecha == fecha,
                Programacion.dias.any(
                    ProgramacionDia.dia_semana_id.in_(dia_semana_ids)
                ),
            )

        stmt = (
            self._base_query()
            .join(Programacion.turno)
            .where(
                Programacion.estado == "activa",
                Programacion.is_active.is_(True),
                or_(
                    Programacion.conductor_id == conductor_id,
                    Programacion.vehiculo_id == vehiculo_id,
                ),
                Turno.hora_inicio < hora_fin,
                Turno.hora_fin > hora_inicio,
                condicion_dia_fecha,
            )
        )

        if exclude_programacion_id is not None:
            stmt = stmt.where(Programacion.id != exclude_programacion_id)

        result = await self.db.execute(stmt)
        return list(result.unique().scalars().all())

    async def update_programacion(self, programacion: Programacion) -> Programacion:
        await self.db.commit()
        cargada = await self.find_programacion_by_id(programacion.id)
        return cargada if cargada is not None else programacion

    async def rollback(self) -> None:
        await self.db.rollback()
