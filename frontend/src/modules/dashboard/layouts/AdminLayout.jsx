
import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { requiereRol, ROLES, getSession } from '../../../app/session'
import AdminSidebar from '../components/AdminSidebar'
import AdminTopbar from '../components/AdminTopbar'
import './AdminLayout.css'

/**
 * Layout principal para la administración de Tura Limpia.
 * Protege las rutas administrativas para usuarios con rol ADMIN o GERENTE.
 */
function AdminLayout() {
  const [colapsado, setColapsado] = useState(true)

  const sesion = getSession()

  // Si no existe una sesión, el usuario debe autenticarse.
  if (!sesion) {
    return <Navigate to="/login" replace />
  }

  // Solo administradores y gerentes pueden acceder al panel.
  const esAutorizado = requiereRol([ROLES.ADMIN, ROLES.GERENTE])

  if (!esAutorizado) {
    return <Navigate to="/" replace />
  }

  const handleToggle = () => {
    setColapsado((prev) => !prev)
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        colapsado={colapsado}
        onToggle={handleToggle}
      />

      <div
        className={`admin-layout__content ${
          colapsado ? 'admin-layout__content--collapsed' : ''
        }`}
      >
        <AdminTopbar />
        <Outlet />
      </div>
    </div>
  )
}

export default AdminLayout
