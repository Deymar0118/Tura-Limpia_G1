from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.turno import Turno


class TurnoRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_turno(self, turno: Turno) -> Turno:
        self.db.add(turno)
        await self.db.commit()
        await self.db.refresh(turno)
        return turno

    async def find_turno_by_id(self, turno_id: str) -> Optional[Turno]:
        stmt = select(Turno).where(Turno.id == turno_id)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def find_turno_by_nombre(self, nombre: str) -> Optional[Turno]:
        nombre_limpio = nombre.strip().lower()
        stmt = select(Turno).where(func.lower(Turno.nombre) == nombre_limpio)
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def get_all_turnos_paginated(
            self,
            offset: int = 0,
            limit: int = 50,
        ) -> tuple[list[Turno], int]:
            total_result = await self.db.execute(
                select(func.count()).select_from(Turno)
            )
            total = total_result.scalar()

            stmt = (
                select(Turno)
                .order_by(Turno.hora_inicio.asc(), Turno.nombre.asc())
                .offset(offset)
                .limit(limit)
            )
            result = await self.db.execute(stmt)
            return list(result.scalars().all()), total

    async def get_turnos_by_estado_paginated(
            self,
            is_activo: bool,
            offset: int = 0,
            limit: int = 50,
        ) -> tuple[list[Turno], int]:
            total_result = await self.db.execute(
                select(func.count())
                .select_from(Turno)
                .where(Turno.is_active.is_(is_activo))
            )
            total = total_result.scalar() or 0

            stmt = (
                select(Turno)
                .where(Turno.is_active.is_(is_activo))
                .order_by(Turno.hora_inicio.asc(), Turno.nombre.asc())
                .offset(offset)
                .limit(limit)
            )
            result = await self.db.execute(stmt)
            return list(result.scalars().all()), total

    async def update_turno(self, turno: Turno) -> Turno:
        await self.db.commit()
        await self.db.refresh(turno)
        return turno
    