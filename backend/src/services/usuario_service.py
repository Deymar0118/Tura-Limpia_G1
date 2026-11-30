from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from src.models.usuario import Usuario
from src.models.perfil import Perfil
from src.models.rol import Rol

from src.repository import (
    UsuarioRepository,
    RolRepository,
    PerfilRepository,
)

from src.schemas import(
    UsuarioResponse,
    UsuarioPaginadoResponse,
    RolEnum,
    GestionPerfilRequest,
    TokenPayload,
    UsuarioEstadoUpdate,
)

class UsuarioService:
    def __init__(
        self,
        usuario_repository: UsuarioRepository,
        perfil_repository: PerfilRepository,
        rol_repository: RolRepository,
    ):
        self.usuario_repository = usuario_repository
        self.perfil_repository = perfil_repository
        self.rol_repository = rol_repository


    async def listar_usuarios_paginados(
        self,
        offset: int,
        limit: int
    ) -> UsuarioPaginadoResponse:
        try:
            usuarios, total = await self.usuario_repository.get_all_usuarios_paginated(
                offset=offset,
                limit=limit,
            )
            total_seguro = total or 0

            items: list[UsuarioResponse] = []
            for usuario in usuarios:
                roles_activos = await self.rol_repository.get_active_roles_by_user(
                    usuario.id
                )
                lista_roles = [RolEnum(r.nombre) for r in roles_activos]
                items.append(self._to_usuario_response(usuario, lista_roles))

            has_next = (offset + len(items)) < total_seguro

            return UsuarioPaginadoResponse(
                items=items,
                total=total_seguro,
                has_next=has_next,
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Rol no válido configurado para el usuario",
            ) from exc
        except SQLAlchemyError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al consultar los usuarios",
            ) from exc

    async def asignar_perfil_usuario(
        self,
        request: GestionPerfilRequest,
        token_payload: TokenPayload,
    ) -> UsuarioResponse:

        if request.usuario_id == token_payload.sub:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes asignar un perfil a tu propio usuario",
            )
    
        if request.rol == RolEnum.ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="La asignación del rol ADMIN no está habilitada",
            )

        try:
            usuario = await self.usuario_repository.find_usuario_by_id(request.usuario_id)
            if usuario is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario no encontrado",
                )

            if usuario.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="No se puede asignar un perfil a un usuario inactivo",
                )

            rol = await self.rol_repository.find_rol_by_nombre(request.rol.value)
            if rol is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Rol no encontrado",
                )

            perfil = await self.perfil_repository.find_perfil_by_user_and_role(
                user_id=usuario.id,
                rol_id=rol.id,
            )

            if perfil is not None and perfil.is_active is True:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El usuario ya tiene este perfil activo",
                )
            elif perfil is not None and perfil.is_active is False:
                await self.perfil_repository.update_profile_status(
                    user_id=usuario.id,
                    role_id=rol.id,
                    is_active=True,
                )
            else:
                nuevo_perfil = Perfil(
                    usuario_id=usuario.id,
                    rol_id=rol.id,
                    is_active=True,
                )
                await self.perfil_repository.create_perfil(nuevo_perfil)

            roles_activos = await self.rol_repository.get_active_roles_by_user(usuario.id)
            lista_roles = [RolEnum(r.nombre) for r in roles_activos]

            return self._to_usuario_response(usuario, lista_roles)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al asignar el perfil al usuario",
            ) from exc

    async def desactivar_perfil_usuario(
        self,
        request: GestionPerfilRequest,
        token_payload: TokenPayload,
    ) -> UsuarioResponse:
        if request.usuario_id == token_payload.sub:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No puedes desactivar un perfil de tu propio usuario",
            )

        if request.rol == RolEnum.ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="La desactivación del rol ADMIN no está habilitada",
            )

        try:
            usuario = await self.usuario_repository.find_usuario_by_id(request.usuario_id)
            if usuario is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Usuario no encontrado",
                )

            if usuario.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El usuario se encuentra inactivo",
                )

            rol = await self.rol_repository.find_rol_by_nombre(request.rol.value)
            if rol is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Rol no encontrado",
                )

            perfil = await self.perfil_repository.find_perfil_by_user_and_role(
                user_id=usuario.id,
                rol_id=rol.id,
            )

            if perfil is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="El usuario no tiene asignado este perfil",
                )

            if perfil.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El perfil ya se encuentra desactivado",
                )

            await self.perfil_repository.update_profile_status(
                user_id=usuario.id,
                role_id=rol.id,
                is_active=False,
            )

            roles_activos = await self.rol_repository.get_active_roles_by_user(usuario.id)
            lista_roles = [RolEnum(r.nombre) for r in roles_activos]

            return self._to_usuario_response(usuario, lista_roles)
        except HTTPException:
            raise
        except SQLAlchemyError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al desactivar el perfil del usuario",
            ) from exc

    async def cambiar_estado_usuario(
            self,
            usuario_id: str,
            data: UsuarioEstadoUpdate,
            token_payload: TokenPayload,
        ) -> UsuarioResponse:
            if usuario_id == token_payload.sub:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No puedes cambiar el estado de tu propio usuario",
                )

            try:
                usuario = await self.usuario_repository.find_usuario_by_id(usuario_id)
                if usuario is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="Usuario no encontrado",
                    )

                usuario.is_active = data.is_active
                actualizado = await self.usuario_repository.update_usuario(usuario)

                roles_activos = await self.rol_repository.get_active_roles_by_user(
                    actualizado.id
                )
                lista_roles = [RolEnum(r.nombre) for r in roles_activos]

                return self._to_usuario_response(actualizado, lista_roles)
            except HTTPException:
                raise
            except ValueError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Rol no válido configurado para el usuario",
                ) from exc
            except SQLAlchemyError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al actualizar el estado del usuario",
                ) from exc

    async def listar_usuarios_por_rol_paginados(
            self,
            rol: RolEnum,
            offset: int,
            limit: int,
        ) -> UsuarioPaginadoResponse:
            try:
                usuarios, total = await self.usuario_repository.get_usuarios_by_rol_paginated(
                    rol_nombre=rol.value,
                    offset=offset,
                    limit=limit,
                )
                total_seguro = total or 0

                items: list[UsuarioResponse] = []
                for usuario in usuarios:
                    roles_activos = await self.rol_repository.get_active_roles_by_user(
                        usuario.id
                    )
                    lista_roles = [RolEnum(r.nombre) for r in roles_activos]
                    items.append(self._to_usuario_response(usuario, lista_roles))

                has_next = (offset + len(items)) < total_seguro

                return UsuarioPaginadoResponse(
                    items=items,
                    total=total_seguro,
                    has_next=has_next,
                )
            except ValueError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Rol no válido configurado para el usuario",
                ) from exc
            except SQLAlchemyError as exc:
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al consultar los usuarios por rol",
                ) from exc

    def _to_usuario_response(
        self,
        usuario: Usuario,
        lista_roles: list[str]
    ) -> UsuarioResponse:

        return UsuarioResponse(
            id=usuario.id,
            nombre=usuario.nombre,
            email=usuario.email,
            roles=lista_roles,
            is_active=usuario.is_active,
            created_at=usuario.created_at,
            last_login=usuario.last_login,
        )