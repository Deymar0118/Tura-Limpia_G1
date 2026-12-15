
from datetime import date

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.conductor import Conductor
from src.models.dia_semana import DiaSemana
from src.models.programacion import Programacion
from src.models.programacion_dia import ProgramacionDia
from src.models.ruta import Ruta
from src.models.turno import Turno
from src.models.usuario import Usuario
from src.models.vehiculo import Vehiculo


class DashboardRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_rutas_resumen(self) -> dict[str, int]:
        rutas_programadas = (
            select(func.count(func.distinct(Programacion.ruta_id)))
            .where(
                Programacion.estado == "activa",
                Programacion.is_active.is_(True),
            )
            .scalar_subquery()
        )

        stmt = select(
            func.count(Ruta.id).label("total"),
            func.count(Ruta.id)
            .filter(Ruta.estado == "activa")
            .label("activas"),
            func.count(Ruta.id)
            .filter(Ruta.estado == "suspendida")
            .label("suspendidas"),
            rutas_programadas.label("programadas"),
        )

        result = await self.db.execute(stmt)
        row = result.one()

        return {
            "total": row.total,
            "activas": row.activas,
            "suspendidas": row.suspendidas,
            "programadas": row.programadas,
        }

    async def get_programaciones_del_dia(self, fecha: date) -> list:
        # Misma regla del módulo de programación: aplica en su fecha
        # o en los días de la semana marcados (1 = lunes ... 7 = domingo).
        aplica_hoy = or_(
            Programacion.fecha == fecha,
            Programacion.dias.any(
                ProgramacionDia.dia_semana.has(
                    DiaSemana.numero == fecha.isoweekday()
                )
            ),
        )

        stmt = (
            select(
                Programacion.id,
                Ruta.numero.label("ruta_numero"),
                Ruta.nombre.label("ruta_nombre"),
                Ruta.tipo_servicio,
                Vehiculo.placa.label("vehiculo"),
                Usuario.nombre.label("conductor"),
                Turno.nombre.label("turno"),
                Turno.hora_inicio,
                Turno.hora_fin,
                Programacion.estado,
            )
            .join(Ruta, Ruta.id == Programacion.ruta_id)
            .join(Vehiculo, Vehiculo.id_vehiculo == Programacion.vehiculo_id)
            .join(Conductor, Conductor.id == Programacion.conductor_id)
            .join(Usuario, Usuario.id == Conductor.usuario_id)
            .join(Turno, Turno.id == Programacion.turno_id)
            .where(
                Programacion.estado == "activa",
                Programacion.is_active.is_(True),
                aplica_hoy,
            )
            .order_by(Turno.hora_inicio, Ruta.numero)
        )

        result = await self.db.execute(stmt)
        return list(result.all())
