from datetime import date
from pydantic import BaseModel, EmailStr, Field


class ConductorEstadoUpdate(BaseModel):
    is_active: bool = Field(..., description="Estado activo o inactivo del conductor")


class ConductorRequest(BaseModel):
    usuario_id: str = Field(..., min_length=1, description="ID del usuario objetivo")

    tipo_documento: str = Field(default="CC",min_length=2,
        max_length=20,description="Tipo de documento de identidad",)
    
    numero_documento: str = Field(...,min_length=5,
        max_length=20, description="Número de documento del conductor",)
    
    numero_licencia: str = Field(...,min_length=5,
        max_length=30,description="Número de licencia de conducción",)
    
    categoria_licencia: str = Field(...,min_length=2,
        max_length=5, description="Categoría de la licencia de conducción",)
    
    fecha_vencimiento_licencia: date = Field(...,
        description="Fecha de vencimiento de la licencia de conducción",)


class ConductorResponse(BaseModel):
    id: str
    nombre: str
    email: EmailStr
    tipo_documento: str
    numero_documento: str
    numero_licencia: str
    categoria_licencia: str
    fecha_vencimiento_licencia: date
    is_active: bool
    usuario_id: str

class ConductorPaginadoResponse(BaseModel):
    items: list[ConductorResponse]
    total: int = Field(..., ge=0)
    has_next: bool