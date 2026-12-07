from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.models.ruta_punto import RutaPunto


class RutaPuntoRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_ruta_id(self, ruta_id: str) -> list[RutaPunto]:
        stmt = (
            select(RutaPunto)
            .options(selectinload(RutaPunto.barrio))
            .where(RutaPunto.ruta_id == ruta_id)
            .order_by(RutaPunto.orden.asc())
        )
        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def find_by_id(self, punto_id: str) -> RutaPunto | None:
        stmt = (
            select(RutaPunto)
            .options(selectinload(RutaPunto.barrio))
            .where(RutaPunto.id == punto_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create_many(self, puntos: list[RutaPunto]) -> list[RutaPunto]:
        self.db.add_all(puntos)
        await self.db.commit()
        return puntos

    async def replace_by_ruta_id(
        self,
        ruta_id: str,
        puntos: list[RutaPunto],
    ) -> list[RutaPunto]:
        await self.db.execute(delete(RutaPunto).where(RutaPunto.ruta_id == ruta_id))
        self.db.add_all(puntos)
        await self.db.commit()
        return await self.get_by_ruta_id(ruta_id)

    async def delete_by_ruta_id(self, ruta_id: str) -> None:
        await self.db.execute(delete(RutaPunto).where(RutaPunto.ruta_id == ruta_id))
        await self.db.commit()