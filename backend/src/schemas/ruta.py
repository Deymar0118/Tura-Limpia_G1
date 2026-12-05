from datetime import datetime
from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    computed_field,
    field_validator,
)


class EstadoRutaEnum(str, Enum):
    ACTIVA = "activa"
    SUSPENDIDA = "suspendida"


class RutaBase(BaseModel):
    nombre: str = Field(..., min_length=1, max_length=100)
    descripcion: str | None = Field(default=None, max_length=500)
    tipo_servicio: str = Field(..., min_length=1, max_length=50)

    @field_validator("nombre", "tipo_servicio")
    @classmethod
    def limpiar_textos_obligatorios(cls, valor: str) -> str:
        valor = valor.strip()

        if not valor:
            raise ValueError("Este campo no puede estar vacío")

        return valor

    @field_validator("descripcion")
    @classmethod
    def limpiar_descripcion(cls, valor: str | None) -> str | None:
        if valor is None:
            return None

        valor = valor.strip()
        return valor or None


class RutaCreate(RutaBase):
    pass


class RutaUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    descripcion: str | None = Field(default=None, max_length=500)
    tipo_servicio: str | None = Field(default=None, min_length=1, max_length=50)

    @field_validator("nombre", "tipo_servicio")
    @classmethod
    def limpiar_textos_obligatorios(
        cls,
        valor: str | None,
    ) -> str | None:
        if valor is None:
            return None

        valor = valor.strip()

        if not valor:
            raise ValueError("Este campo no puede estar vacío")

        return valor

    @field_validator("descripcion")
    @classmethod
    def limpiar_descripcion(cls, valor: str | None) -> str | None:
        if valor is None:
            return None

        valor = valor.strip()
        return valor or None


class RutaStatusUpdate(BaseModel):
    estado: EstadoRutaEnum


class RutaResponse(RutaBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    numero: int
    estado: EstadoRutaEnum
    created_at: datetime
    updated_at: datetime | None = None

    @computed_field
    @property
    def codigo(self) -> str:
        return f"{self.numero:02d}"


class RutaPaginadaResponse(BaseModel):
    items: list[RutaResponse]
    total: int = Field(..., ge=0)
    offset: int = Field(..., ge=0)
    limit: int = Field(..., ge=1)
