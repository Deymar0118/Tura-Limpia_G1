from datetime import datetime
from pydantic import BaseModel, Field

from .auth import RolEnum

class UsuarioResponse(BaseModel):
    id: str
    nombre: str
    email: str
    roles: list[RolEnum]
    is_active: bool
    created_at: datetime | None = None
    last_login: datetime | None = None

class UsuarioPaginadoResponse(BaseModel):
    items: list[UsuarioResponse]
    total: int = Field(..., ge=0)
    has_next: bool


class GestionPerfilRequest(BaseModel):
    usuario_id: str = Field(..., min_length=1, description="ID del usuario objetivo")
    rol: RolEnum = Field(..., description="Rol o perfil a gestionar en el usuario")

class UsuarioEstadoUpdate(BaseModel):
    is_active: bool = Field(..., description="Estado activo o inactivo del usuario")
