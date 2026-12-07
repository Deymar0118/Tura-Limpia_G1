
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.ruta import Ruta


class DashboardRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_rutas_resumen(self) -> dict[str, int]:
        stmt = select(
            func.count(Ruta.id).label("total"),
            func.count(Ruta.id)
            .filter(Ruta.estado == "activa")
            .label("activas"),
            func.count(Ruta.id)
            .filter(Ruta.estado == "suspendida")
            .label("suspendidas"),
        )

        result = await self.db.execute(stmt)
        row = result.one()

        return {
            "total": row.total,
            "activas": row.activas,
            "suspendidas": row.suspendidas,
        }
