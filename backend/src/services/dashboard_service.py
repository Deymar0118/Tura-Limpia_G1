
from datetime import date, datetime, timedelta, timezone

from src.repository import UsuarioRepository, VehiculoRepository
from src.repository.dashboard_repository import DashboardRepository

# Colombia no tiene horario de verano: siempre UTC-5.
ZONA_COLOMBIA = timezone(timedelta(hours=-5))


class DashboardService:
    def __init__(
        self,
        usuario_repository: UsuarioRepository,
        vehiculo_repository: VehiculoRepository,
        dashboard_repository: DashboardRepository,
    ):
        self.usuario_repository = usuario_repository
        self.vehiculo_repository = vehiculo_repository
        self.dashboard_repository = dashboard_repository

    async def obtener_resumen(self) -> dict:
        usuarios = await self.usuario_repository.get_usuarios_count_by_estado()
        vehiculos = await self.vehiculo_repository.get_resumen_dashboard()
        conductores = await self.usuario_repository.get_conductores_count()
        rutas = await self.dashboard_repository.get_rutas_resumen()
        programaciones_hoy = await self._obtener_programaciones_hoy()

        return {
            **usuarios,
            "vehiculos": vehiculos,
            "conductores": conductores,
            "rutas": rutas,
            "programaciones_hoy": programaciones_hoy,
        }

    async def _obtener_programaciones_hoy(self) -> dict:
        hoy: date = datetime.now(ZONA_COLOMBIA).date()
        filas = await self.dashboard_repository.get_programaciones_del_dia(hoy)

        items = [
            {
                "id": fila.id,
                "ruta": f"Ruta {fila.ruta_numero:02d} - {fila.ruta_nombre}",
                "tipo_servicio": fila.tipo_servicio,
                "vehiculo": fila.vehiculo,
                "conductor": fila.conductor,
                "turno": fila.turno,
                "hora_inicio": fila.hora_inicio,
                "hora_fin": fila.hora_fin,
                "estado": fila.estado,
            }
            for fila in filas
        ]

        return {"fecha": hoy, "total": len(items), "items": items}
