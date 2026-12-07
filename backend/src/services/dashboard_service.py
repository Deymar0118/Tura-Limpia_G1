
from src.repository import UsuarioRepository, VehiculoRepository
from src.repository.dashboard_repository import DashboardRepository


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

        return {
            **usuarios,
            "vehiculos": vehiculos,
            "conductores": conductores,
            "rutas": rutas,
        }
