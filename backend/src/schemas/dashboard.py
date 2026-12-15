
from datetime import date, time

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
    programadas: int


class ProgramacionHoyItem(BaseModel):
    id: str
    ruta: str
    tipo_servicio: str
    vehiculo: str
    conductor: str
    turno: str
    hora_inicio: time
    hora_fin: time
    estado: str


class ProgramacionesHoyResumen(BaseModel):
    fecha: date
    total: int
    items: list[ProgramacionHoyItem]


class DashboardResumenResponse(BaseModel):
    total: int
    activos: int
    inactivos: int
    vehiculos: VehiculosResumen
    conductores: ConductoresResumen
    rutas: RutasResumen
    programaciones_hoy: ProgramacionesHoyResumen
