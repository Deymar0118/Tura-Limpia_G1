
from fastapi import APIRouter, Depends
from src.services.dashboard_service import DashboardService
from src.security import requiere_rol

from src.schemas import (
    RolEnum,
    DashboardResumenResponse,
)
from src.dependencies import get_dashboard_service


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


@router.get(
    "/resumen",
    response_model=DashboardResumenResponse,
    summary="Obtener resumen del Dashboard",
    description="Retorna las métricas generales de usuarios del sistema.",
    responses={
        200: {"description": "Resumen obtenido correctamente"},
        401: {"description": "Token inválido o expirado"},
        403: {"description": "No tiene permisos para acceder al Dashboard"},
    },
)
async def obtener_resumen_dashboard(
    dashboard_service: DashboardService = Depends(
        get_dashboard_service
    ),
    usuario=Depends(
        requiere_rol(RolEnum.ADMIN, RolEnum.GERENTE)
    ),
):
    return await dashboard_service.obtener_resumen()
