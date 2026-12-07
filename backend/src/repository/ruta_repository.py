from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.models.ruta import Ruta


class RutaRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_ruta(self, ruta: Ruta) -> Ruta:
        if self.db.get_bind().dialect.name == "sqlite":
            ultimo_numero = await self.db.scalar(select(func.max(Ruta.numero)))
            ruta.numero = (ultimo_numero or 0) + 1

        self.db.add(ruta)
        await self.db.commit()
        return await self.find_ruta_by_id(ruta.id)

    async def get_all_rutas(
        self,
        estado: str | None = None,
    ) -> list[Ruta]:
        stmt = select(Ruta).options(selectinload(Ruta.puntos))

        if estado is not None:
            stmt = stmt.where(Ruta.estado == estado)

        stmt = stmt.order_by(Ruta.numero.asc())

        result = await self.db.execute(stmt)
        return list(result.scalars().all())

    async def get_rutas_paginated(
        self,
        estado: str | None = None,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[list[Ruta], int]:
        count_stmt = select(func.count()).select_from(Ruta)
        stmt = select(Ruta).options(selectinload(Ruta.puntos))

        if estado is not None:
            count_stmt = count_stmt.where(Ruta.estado == estado)
            stmt = stmt.where(Ruta.estado == estado)

        total_result = await self.db.execute(count_stmt)
        total = total_result.scalar_one()

        stmt = (
            stmt.order_by(Ruta.numero.asc())
            .offset(offset)
            .limit(limit)
        )

        result = await self.db.execute(stmt)
        return list(result.scalars().all()), total

    async def find_ruta_by_id(
        self,
        ruta_id: str,
    ) -> Ruta | None:
        stmt = (
            select(Ruta)
            .options(selectinload(Ruta.puntos))
            .where(Ruta.id == ruta_id)
        )

        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def update_ruta(
        self,
        ruta: Ruta,
    ) -> Ruta:
        await self.db.commit()
        return await self.find_ruta_by_id(ruta.id)