from fastapi import HTTPException, status
from sqlalchemy.exc import SQLAlchemyError

from src.models import (
    Conductor,
    Usuario,
)
from src.repository import (
    ConductorRepository,
    UsuarioRepository,
)
from src.schemas import (
    ConductorRequest,
    ConductorResponse,
    ConductorPaginadoResponse,
    ConductorEstadoUpdate,
)
import  logging

logger = logging.getLogger("turalimpia.condcutor_service")

class ConductorService:
    def __init__(self, conductor_repository: ConductorRepository, usuario_repository: UsuarioRepository):
        self.conductor_repository = conductor_repository
        self.usuario_repository = usuario_repository

    async def registrar_conductor(self, data: ConductorRequest, actor_id: str) -> ConductorResponse:

        try:  
            usuario = await self.usuario_repository.find_usuario_by_id(data.usuario_id)

            if usuario is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="El usuario no fue encontrado",
                )

            if usuario.is_active is False:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="El usuario desativado",
                )
            usuario_registrado = await self.conductor_repository.find_by_usuario(usuario.id)

            if usuario_registrado: 
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Este usuario ya fue fue asigandao como conductor",
                )
            
            numero_documento = data.numero_documento.strip()
            numero_licencia = data.numero_licencia.strip()
            categoria_licencia = data.categoria_licencia.strip().upper()
            tipo_documento = data.tipo_documento.strip().upper()

            licencia = await self.conductor_repository.find_by_numero_licencia(numero_licencia)

            if licencia is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="esta numero de liencia ya fue registrado",
                )
           
            documento =  await self.conductor_repository.find_by_numero_documento(numero_documento)

            if documento is not None:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="esta numero de documento ya fue registrado",
                )

            conductor = Conductor(
                usuario_id= data.usuario_id,
                tipo_documento=tipo_documento,
                numero_documento=numero_documento,
                numero_licencia=numero_licencia,
                categoria_licencia=categoria_licencia,
                fecha_vencimiento_licencia=data.fecha_vencimiento_licencia,
                created_by=actor_id,
            )
            created = await self.conductor_repository.create_conducto(conductor)
            logger.info(
                "Conductor creado conductor_id=%s usuario_id=%s actor_id=%s",
                created.id,
                data.usuario_id,
                actor_id,
            )
            return self._to_response(conductor=created, usuario=usuario)
        
        except HTTPException:
             raise
        except SQLAlchemyError as e:
            logger.exception(
               "Error de base de datos al registrar conductor usuario_id=%s | detalle=%s",
                data.usuario_id, e,)
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error interno al registrar conductor",
                )

    async def actualizar_conductor(
            self,
            conductor_id: str,
            data: ConductorRequest,
            actor_id: str,
        ) -> ConductorResponse:
            try:
                conductor = await self.conductor_repository.find_by_id(conductor_id)
                if conductor is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El conductor no fue encontrado",
                    )

                if conductor.is_active is False:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail="No se puede actualizar un conductor inactivo",
                    )

                usuario = await self.usuario_repository.find_usuario_by_id(
                    data.usuario_id
                )
                if usuario is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El usuario objetivo no existe",
                    )

                if usuario.is_active is False:
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail="El usuario está desactivado",
                    )

                if data.usuario_id != conductor.usuario_id:
                    usuario_registrado = (
                        await self.conductor_repository.find_by_usuario(
                            data.usuario_id
                        )
                    )
                    if usuario_registrado is not None:
                        raise HTTPException(
                            status_code=status.HTTP_409_CONFLICT,
                            detail="Este usuario ya fue asignado como conductor",
                        )

                tipo_documento = data.tipo_documento.strip().upper()
                numero_documento = data.numero_documento.strip()
                numero_licencia = data.numero_licencia.strip()
                categoria_licencia = data.categoria_licencia.strip().upper()

                if numero_documento != conductor.numero_documento:
                    documento = (
                        await self.conductor_repository.find_by_numero_documento(
                            numero_documento
                        )
                    )
                    if documento is not None:
                        raise HTTPException(
                            status_code=status.HTTP_409_CONFLICT,
                            detail="Este número de documento ya fue registrado",
                        )

                if numero_licencia != conductor.numero_licencia:
                    licencia = (
                        await self.conductor_repository.find_by_numero_licencia(
                            numero_licencia
                        )
                    )
                    if licencia is not None:
                        raise HTTPException(
                            status_code=status.HTTP_409_CONFLICT,
                            detail="Este número de licencia ya fue registrado",
                        )

                conductor.usuario_id = data.usuario_id
                conductor.tipo_documento = tipo_documento
                conductor.numero_documento = numero_documento
                conductor.numero_licencia = numero_licencia
                conductor.categoria_licencia = categoria_licencia
                conductor.fecha_vencimiento_licencia = (
                    data.fecha_vencimiento_licencia
                )
                conductor.updated_by = actor_id

                actualizado = await self.conductor_repository.update_conducto(conductor)
                logger.info(
                    "Conductor actualizado conductor_id=%s usuario_id=%s actor_id=%s",
                    actualizado.id,
                    data.usuario_id,
                    actor_id,
                )
                return self._to_response(conductor=actualizado, usuario=usuario)

            except HTTPException:
                raise
            except SQLAlchemyError as e:
                logger.exception(
                    "Error de base de datos al actualizar conductor usuario_id=%s | detalle=%s",
                    data.usuario_id,
                    e,
                )
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al actualizar conductor",
                )

    async def obtener_conductor_por_id(
            self,
            conductor_id: str,
            actor_id: str,
        ) -> ConductorResponse:
            try:
                conductor = await self.conductor_repository.find_by_id(conductor_id)
                if conductor is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El conductor no fue encontrado",
                    )

                usuario = await self.usuario_repository.find_usuario_by_id(
                    conductor.usuario_id
                )
                if usuario is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El usuario asociado al conductor no fue encontrado",
                    )

                logger.info(
                    "Conductor consultado conductor_id=%s actor_id=%s",
                    conductor.id,
                    actor_id,
                )
                return self._to_response(conductor=conductor, usuario=usuario)

            except HTTPException:
                raise
            except SQLAlchemyError as e:
                logger.exception(
                    "Error de base de datos al consultar conductor_id=%s | detalle=%s",
                    conductor_id,
                    e,
                )
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al consultar conductor",
                )

    async def listar_conductores_paginados(
            self,
            offset: int,
            limit: int,
        ) -> ConductorPaginadoResponse:
            try:
                conductores, total = (
                    await self.conductor_repository.get_all_conductores_paginated(
                        offset=offset,
                        limit=limit,
                    )
                )
                total_seguro = total or 0

                items: list[ConductorResponse] = []
                for conductor in conductores:
                    usuario = conductor.usuario
                    if usuario is None:
                        usuario = await self.usuario_repository.find_usuario_by_id(
                            conductor.usuario_id
                        )
                    if usuario is not None:
                        items.append(
                            self._to_response(conductor=conductor, usuario=usuario)
                        )

                has_next = (offset + len(items)) < total_seguro

                logger.info(
                    "Conductores listados total=%d count=%d offset=%d limit=%d has_next=%s actor_id=%s",
                    total_seguro,
                    len(items),
                    offset,
                    limit,
                    has_next,
                )

                return ConductorPaginadoResponse(
                    items=items,
                    total=total_seguro,
                    has_next=has_next,
                )

            except HTTPException:
                raise
            except SQLAlchemyError as e:
                logger.exception(
                    "Error de base de datos al listar conductores | detalle=%s",
                    e,
                )
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al listar conductores",
                )

    async def cambiar_estado_conductor(
            self,
            conductor_id: str,
            data: ConductorEstadoUpdate,
            actor_id: str,
        ) -> ConductorResponse:
            try:
                conductor = await self.conductor_repository.find_by_id(conductor_id)
                if conductor is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El conductor no fue encontrado",
                    )

                usuario = conductor.usuario
                if usuario is None:
                    usuario = await self.usuario_repository.find_usuario_by_id(
                        conductor.usuario_id
                    )
                if usuario is None:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="El usuario asociado al conductor no fue encontrado",
                    )

                conductor.is_active = data.is_active
                conductor.updated_by = actor_id

                actualizado = await self.conductor_repository.update_conducto(
                    conductor
                )
                logger.info(
                    "Estado de conductor actualizado conductor_id=%s is_active=%s actor_id=%s",
                    actualizado.id,
                    actualizado.is_active,
                    actor_id,
                )
                return self._to_response(conductor=actualizado, usuario=usuario)

            except HTTPException:
                raise
            except SQLAlchemyError as e:
                logger.exception(
                    "Error de base de datos al cambiar estado conductor_id=%s | detalle=%s",
                    conductor_id,
                    e,
                )
                raise HTTPException(
                    status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                    detail="Error interno al cambiar el estado del conductor",
                )

    def _to_response(self, conductor: Conductor, usuario: Usuario) -> ConductorResponse:
        return ConductorResponse(
            id=conductor.id,
            nombre=usuario.nombre,
            email=usuario.email,
            tipo_documento=conductor.tipo_documento,
            numero_documento=conductor.numero_documento,
            numero_licencia=conductor.numero_licencia,
            categoria_licencia=conductor.categoria_licencia,
            fecha_vencimiento_licencia=conductor.fecha_vencimiento_licencia,
            is_active=conductor.is_active,
            usuario_id=conductor.usuario_id,
        )