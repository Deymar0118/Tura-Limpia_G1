from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.ruta import Ruta


class RutaRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_ruta(self, ruta: Ruta) -> Ruta:
        # SQLite no genera Identity en una columna INTEGER independiente de la
        # clave primaria. MAX(numero) + 1 es deliberadamente una solución local
        # y no es segura ante inserciones simultáneas.
        if self.db.get_bind().dialect.name == "sqlite":
            ultimo_numero = await self.db.scalar(select(func.max(Ruta.numero)))
            ruta.numero = (ultimo_numero or 0) + 1

        self.db.add(ruta)
        await self.db.commit()
        await self.db.refresh(ruta)
        return ruta

    async def get_all_rutas(
        self,
        estado: str | None = None,
    ) -> list[Ruta]:
        stmt = select(Ruta)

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
        stmt = select(Ruta)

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
        stmt = select(Ruta).where(Ruta.id == ruta_id)

        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def update_ruta(
        self,
        ruta: Ruta,
    ) -> Ruta:
        await self.db.commit()
        await self.db.refresh(ruta)
        return ruta
