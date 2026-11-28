from fastapi import APIRouter, Depends, Query, Request, status

from src.security import(
    limiter,
    requiere_rol,
)
from src.schemas import (
    RolEnum,
    TokenPayload,
    UsuarioPaginadoResponse,
    GestionPerfilRequest,
    UsuarioResponse,
)
from src.services import UsuarioService
from src.dependencies import get_usuario_service

router = APIRouter(prefix="/usuarios", tags=["Usuarios"])


@router.get(
    "",
    response_model=UsuarioPaginadoResponse,
    summary="Listar todos los usuarios",
    description="Retorna la lista paginada de usuarios registrados. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Lista paginada de usuarios"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def listar_usuarios(
    request: Request,
    offset: int = Query(default=0, ge=0, description="Registros a saltar"),
    limit: int = Query(default=50, ge=1, le=200, description="Cantidad maxima de resultados"),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
    usuario_service: UsuarioService = Depends(get_usuario_service),
):
    return await usuario_service.listar_usuarios_paginados(offset=offset, limit=limit)


@router.post(
    "/perfil",
    response_model=UsuarioResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Asignar perfil a un usuario",
    description="Se le asigna un perfil a un usuario. Solo accesible para ADMIN y GERENTE.",
    responses={
        201: {"description": "Perfil asignado correctamente al usuario"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE"},
        409: {"description": "El usuario esta desativado o ya tiene es perfil"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def asignar_perfil_usuario(
    request: Request,
    perfil_request: GestionPerfilRequest,
    usuario_service: UsuarioService = Depends(get_usuario_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> UsuarioResponse:
    return await usuario_service.asignar_perfil_usuario(request=perfil_request, token_payload=usuario)


@router.patch(
    "/perfil/desactivar",
    response_model=UsuarioResponse,
    status_code=status.HTTP_200_OK,
    summary="Desactivar perfil de un usuario",
    description="Desactiva un perfil asignado a un usuario. Solo accesible para ADMIN y GERENTE.",
    responses={
        200: {"description": "Perfil desactivado correctamente y usuario actualizado"},
        401: {"description": "Token invalido o expirado"},
        403: {"description": "Acceso denegado — solo ADMIN y GERENTE o operacion no permitida"},
        404: {"description": "Usuario, rol o perfil no encontrado"},
        409: {"description": "El usuario esta inactivo o el perfil ya esta desactivado"},
        429: {"description": "Limite de solicitudes excedido (10/min)"},
    },
)
@limiter.limit("10/minute")
async def desactivar_perfil_usuario(
    request: Request,
    perfil_request: GestionPerfilRequest,
    usuario_service: UsuarioService = Depends(get_usuario_service),
    usuario: TokenPayload = Depends(requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)),
) -> UsuarioResponse:
    return await usuario_service.desactivar_perfil_usuario(
        request=perfil_request,
        token_payload=usuario,
    )