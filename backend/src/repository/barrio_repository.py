from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.barrio import Barrio


class BarrioRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_barrio(self, barrio: Barrio) -> Barrio:
        self.db.add(barrio)
        await self.db.commit()
        await self.db.refresh(barrio)
        return barrio
    
    async def get_all_barrios_paginated(
        self,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[list[Barrio], int]:
        total_result = await self.db.execute(
            select(func.count()).select_from(Barrio)
        )
        total = total_result.scalar_one()

        stmt = (
            select(Barrio)
            .order_by(Barrio.nombre.asc())
            .offset(offset)
            .limit(limit)
        )
        result = await self.db.execute(stmt)

        return list(result.scalars().all()), total

    async def find_barrio_by_id(self, barrio_id: str) -> Barrio | None:
        stmt = select(Barrio).where(Barrio.id == barrio_id)
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def find_barrio_by_nombre(self, nombre: str) -> Barrio | None:
        stmt = select(Barrio).where(func.lower(Barrio.nombre) == nombre.strip().lower())
        return (await self.db.execute(stmt)).scalar_one_or_none()

    async def update_barrio(self, barrio: Barrio) -> Barrio:
        await self.db.commit()
        await self.db.refresh(barrio)
        return barrio

    async def get_by_ids(self, barrio_ids: list[str]) -> list[Barrio]:
        if not barrio_ids:
            return []
        
        stmt = select(Barrio).where(Barrio.id.in_(barrio_ids))
        result = await self.db.execute(stmt)
        return list(result.scalars().all())
