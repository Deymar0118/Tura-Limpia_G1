
from pydantic import BaseModel


class VehiculosResumen(BaseModel):
    total: int
    disponibles: int
    en_mantenimiento: int


class ConductoresResumen(BaseModel):
    total: int
    activos: int


class RutasResumen(BaseModel):
    total: int
    activas: int
    suspendidas: int


class DashboardResumenResponse(BaseModel):
    total: int
    activos: int
    inactivos: int
    vehiculos: VehiculosResumen
    conductores: ConductoresResumen
    rutas: RutasResumen
