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


class TipoPuntoEnum(str, Enum):
    INICIO = "inicio"
    PASO = "paso"
    PARADA = "parada"
    FIN = "fin"


class RutaPuntoBase(BaseModel):
    orden: int = Field(..., ge=1)
    latitud: float = Field(..., ge=-90, le=90)
    longitud: float = Field(..., ge=-180, le=180)
    tipo_punto: TipoPuntoEnum = Field(default=TipoPuntoEnum.PASO)
    barrio_id: str | None = Field(default=None, max_length=36)
    etiqueta: str | None = Field(default=None, max_length=120)

    @field_validator("barrio_id", "etiqueta")
    @classmethod
    def limpiar_opcionales(cls, valor: str | None) -> str | None:
        if valor is None:
            return None
        limpio = valor.strip()
        return limpio or None


class RutaPuntoCreate(RutaPuntoBase):
    pass


class RutaPuntoResponse(RutaPuntoBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    ruta_id: str
    created_at: datetime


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
    barrio_ids: list[str] = Field(default_factory=list)
    puntos: list[RutaPuntoCreate] = Field(default_factory=list)

    @field_validator("barrio_ids")
    @classmethod
    def limpiar_barrio_ids(cls, valores: list[str]) -> list[str]:
        limpios = [v.strip() for v in valores if v and v.strip()]
        return list(dict.fromkeys(limpios))


class RutaUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    descripcion: str | None = Field(default=None, max_length=500)
    tipo_servicio: str | None = Field(default=None, min_length=1, max_length=50)
    barrio_ids: list[str] | None = Field(default=None)
    puntos: list[RutaPuntoCreate] | None = Field(default=None)

    @field_validator("nombre", "tipo_servicio")
    @classmethod
    def limpiar_textos_obligatorios(cls, valor: str | None) -> str | None:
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

    @field_validator("barrio_ids")
    @classmethod
    def limpiar_barrio_ids(cls, valores: list[str] | None) -> list[str] | None:
        if valores is None:
            return None
        limpios = [v.strip() for v in valores if v and v.strip()]
        return list(dict.fromkeys(limpios))


class RutaStatusUpdate(BaseModel):
    estado: EstadoRutaEnum


class RutaResponse(RutaBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    numero: int
    estado: EstadoRutaEnum
    barrio_ids: list[str] = Field(default_factory=list)
    puntos: list[RutaPuntoResponse] = Field(default_factory=list)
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