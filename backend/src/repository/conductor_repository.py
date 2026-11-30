from typing import Optional

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from src.models.conductor import Conductor


class ConductorRepository:
    def __init__(self, db: AsyncSession) -> None:
        self.db = db

    async def find_by_id(self, conductor_id: str) -> Optional[Conductor]:
        stmt = (
            select(Conductor)
            .options(joinedload(Conductor.usuario))
            .where(Conductor.id == conductor_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def find_by_numero_licencia(self, numero_licencia: str) -> Optional[Conductor]:
        stmt = (
            select(Conductor)
            .options(joinedload(Conductor.usuario))
            .where(Conductor.numero_licencia == numero_licencia)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def find_by_numero_documento(self, numero_documento: str) -> Optional[Conductor]:
        stmt = (
            select(Conductor)
            .options(joinedload(Conductor.usuario))
            .where(Conductor.numero_documento == numero_documento)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def find_by_usuario(self, usuario_id: str) -> Optional[Conductor]:
        stmt = (
            select(Conductor)
            .options(joinedload(Conductor.usuario))
            .where(Conductor.usuario_id == usuario_id)
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def create_conducto(self, conductor: Conductor) -> Conductor:
        self.db.add(conductor)
        await self.db.commit()
        await self.db.refresh(conductor)
        return conductor

    async def update_conducto(self, conductor: Conductor) -> Conductor:
        await self.db.commit()
        await self.db.refresh(conductor)
        return conductor
    
    async def get_all_conductores_paginated(
        self,
        offset: int = 0,
        limit: int = 50,
    ) -> tuple[list[Conductor], int]:
        total_result = await self.db.execute(
            select(func.count()).select_from(Conductor)
        )
        total = total_result.scalar() or 0

        stmt = (
            select(Conductor)
            .options(joinedload(Conductor.usuario))
            .order_by(Conductor.numero_documento.asc())
            .offset(offset)
            .limit(limit)
        )
        result = await self.db.execute(stmt)

        return list(result.unique().scalars().all()), total
    