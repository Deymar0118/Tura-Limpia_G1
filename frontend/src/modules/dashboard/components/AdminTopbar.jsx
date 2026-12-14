// src/modules/dashboard/components/AdminTopbar.jsx
import { useLocation, useNavigate } from 'react-router-dom'
import { getSession, ETIQUETA_ROL } from '../../../app/session'
import { cerrarSesion } from '../../auth/services/authService'
import './AdminTopbar.css'

const TITULOS_POR_RUTA = {
  '/dashboard': { seccion: 'Dashboard', titulo: 'Panel Principal' },
  '/admin/usuarios': { seccion: 'Administración', titulo: 'Gestión de Usuarios' },
  '/admin/conductores': { seccion: 'Administración', titulo: 'Gestión de Conductores' },
  '/admin/conductores/registrar': { seccion: 'Conductores', titulo: 'Asignar Conductor' },
  '/admin/vehiculos': { seccion: 'Administración', titulo: 'Gestión de Vehículos' },
  '/admin/turnos-programacion': { seccion: 'Operación', titulo: 'Turnos y Programación' },
  '/admin/rutas': { seccion: 'Operación', titulo: 'Territorio y Rutas' },
  '/admin/rutas/barrios': { seccion: 'Operación', titulo: 'Barrios y Sectores' },
  '/rutas': { seccion: 'Operación', titulo: 'Consulta de Rutas' },
}

function obtenerInfoRuta(pathname) {
  if (TITULOS_POR_RUTA[pathname]) return TITULOS_POR_RUTA[pathname]
  if (pathname.startsWith('/admin/conductores/editar')) {
    return { seccion: 'Conductores', titulo: 'Editar Conductor' }
  }
  return { seccion: 'Administración', titulo: 'Tura Limpia' }
}

function obtenerIniciales(nombre = '') {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || '')
    .join('') || 'U'
}

export default function AdminTopbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const sesion = getSession()

  const { seccion, titulo } = obtenerInfoRuta(pathname)
  const nombreUsuario = sesion?.nombre || sesion?.nombre_usuario || 'Usuario'
  const rolesUsuario = Array.isArray(sesion?.roles) ? sesion.roles : []
  const rolTexto =
    rolesUsuario.length > 0
      ? rolesUsuario
          .map((rol) => ETIQUETA_ROL[String(rol).toLowerCase()] || rol)
          .join(', ')
      : 'Sin rol asignado'

  const handleCerrarSesion = async () => {
    try {
      await cerrarSesion()
    } catch {
      // Continuar con limpieza local si falla la red
    } finally {
      navigate('/login', { replace: true })
    }
  }

  return (
    <header className="tl-admin-topbar">
      <div className="tl-admin-topbar__izquierda">
        <div className="tl-admin-topbar__breadcrumb">
          <span className="tl-admin-topbar__marca">Tura Limpia</span>
          <span>/</span>
          <span>{seccion}</span>
        </div>
        <h2 className="tl-admin-topbar__titulo">{titulo}</h2>
      </div>

      <div className="tl-admin-topbar__derecha">
        <div className="tl-admin-topbar__usuario-texto">
          <span className="tl-admin-topbar__nombre" title={nombreUsuario}>
            {nombreUsuario}
          </span>
          <span className="tl-admin-topbar__rol">{rolTexto}</span>
        </div>

        <div className="tl-admin-topbar__avatar" aria-hidden="true">
          {obtenerIniciales(nombreUsuario)}
        </div>

        <button
          type="button"
          className="tl-admin-topbar__logout"
          onClick={handleCerrarSesion}
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  )
}
