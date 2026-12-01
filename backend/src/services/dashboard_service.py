
from src.repository import UsuarioRepository, VehiculoRepository


class DashboardService:
    def __init__(
        self,
        usuario_repository: UsuarioRepository,
        vehiculo_repository: VehiculoRepository,
    ):
        self.usuario_repository = usuario_repository
        self.vehiculo_repository = vehiculo_repository

    async def obtener_resumen(self) -> dict:
        usuarios = await self.usuario_repository.get_usuarios_count_by_estado()
        vehiculos = await self.vehiculo_repository.get_resumen_dashboard()
        conductores = await self.usuario_repository.get_conductores_count()

        return {
            **usuarios,
            "vehiculos": vehiculos,
            "conductores": conductores,
        }
