
from typing import Optional

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from src.models.perfil import Perfil


class PerfilRepository:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def create_perfil(self, perfil: Perfil) -> Perfil:
        self.db.add(perfil)
        await self.db.commit()
        await self.db.refresh(perfil)
        return perfil

    async def cambiar_estado_perfil(
        self,
        user_id: str,
        rol_id: str,
        nuevo_estado: bool
    ) -> Optional[Perfil]:
        stmt = select(Perfil).where(
            Perfil.usuario_id == user_id,
            Perfil.rol_id == rol_id,
        )
        result = await self.db.execute(stmt)
        perfil = result.scalar_one_or_none()

        if perfil:
            perfil.is_active = nuevo_estado
            await self.db.commit()
            await self.db.refresh(perfil)

        return perfil

    async def delete_perfil_by_user(self, user_id: str) -> bool:
        stmt = select(Perfil).where(
            Perfil.usuario_id == user_id
        )
        result = await self.db.execute(stmt)
        perfiles = result.scalars().all()

        if perfiles:
            for perfil in perfiles:
                await self.db.delete(perfil)

            await self.db.commit()
            return True

        return False

    async def find_perfil_by_user_and_role(
        self,
        user_id: str,
        rol_id: str,
    ) -> Optional[Perfil]:
        stmt = select(Perfil).where(
            Perfil.usuario_id == user_id,
            Perfil.rol_id == rol_id,
        )
        result = await self.db.execute(stmt)
        return result.scalar_one_or_none()

    async def update_profile_status(
        self,
        user_id: str,
        role_id: str,
        is_active: bool
    ) -> Optional[Perfil]:
        return await self.cambiar_estado_perfil(
            user_id,
            role_id,
            is_active,
        )

    async def deactivate_all_by_user(self, user_id: str) -> bool:
        stmt = (
            update(Perfil)
            .where(Perfil.usuario_id == user_id)
            .values(is_active=False)
        )
        result = await self.db.execute(stmt)
        await self.db.commit()

        return result.rowcount > 0
