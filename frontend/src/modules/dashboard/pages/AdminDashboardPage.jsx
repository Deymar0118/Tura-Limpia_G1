import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  RefreshCw,
  Route,
  Truck,
  UserRound,
  UsersRound,
  Wrench,
  CircleCheck,
  Ban,
} from 'lucide-react'
import { getSession } from '../../../app/session'
import welcomeLandscape from '../../../shared/assets/Emblema ecológico costero con olas y palmeras.png'
import { cargarMetricasAdmin } from '../services/dashboardService'
import './AdminDashboardPage.css'

function AdminDashboardPage() {
  const sesion = getSession()

  const [metricas, setMetricas] = useState(null)
  const [cargandoMetricas, setCargandoMetricas] = useState(true)
  const [errorMetricas, setErrorMetricas] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const nombreUsuario =
    sesion?.nombre || sesion?.nombre_usuario || 'Administrador'

  useEffect(() => {
    let activo = true

    cargarMetricasAdmin()
      .then((datos) => {
        if (!activo) return
        setErrorMetricas(false)
        setMetricas(datos)
      })
      .catch(() => {
        if (!activo) return
        setMetricas(null)
        setErrorMetricas(true)
      })
      .finally(() => {
        if (!activo) return
        setCargandoMetricas(false)
      })

    return () => {
      activo = false
    }
  }, [recarga])

  const handleRecargarMetricas = () => {
    setCargandoMetricas(true)
    setErrorMetricas(false)
    setRecarga((n) => n + 1)
  }

  // Muestra puntos suspensivos durante la carga y una raya si no hay dato.
  const valor = (dato) => {
    if (cargandoMetricas) return '...'
    if (errorMetricas || dato === undefined || dato === null) return '—'
    return dato
  }

  const secciones = [
    {
      id: 'usuarios',
      titulo: 'Usuarios',
      descripcion: 'Gestión de usuarios del sistema.',
      icon: UsersRound,
      color: 'blue',
      tarjetas: [
        { etiqueta: 'Total Usuarios', dato: metricas?.usuariosTotal, tag: 'Registrados', color: 'blue', icon: UsersRound },
        { etiqueta: 'Usuarios Activos', dato: metricas?.usuariosActivos, tag: 'Habilitados', color: 'green', icon: CircleCheck },
        { etiqueta: 'Usuarios Inactivos', dato: metricas?.usuariosInactivos, tag: 'Sin acceso', color: 'red', icon: Ban },
      ],
    },
    {
      id: 'vehiculos',
      titulo: 'Vehículos',
      descripcion: 'Estado y disponibilidad de la flota de recolección.',
      icon: Truck,
      color: 'green',
      tarjetas: [
        { etiqueta: 'Vehículos Totales', dato: metricas?.vehiculosTotal, tag: 'Registrados', color: 'amber', icon: Truck },
        { etiqueta: 'Vehículos Disponibles', dato: metricas?.vehiculosDisponibles, tag: 'Operativos', color: 'green', icon: Truck },
        { etiqueta: 'Vehículos en Mantenimiento', dato: metricas?.vehiculosMantenimiento, tag: 'Fuera de servicio', color: 'red', icon: Wrench },
      ],
    },
    {
      id: 'conductores',
      titulo: 'Conductores',
      descripcion: 'Información del personal de conducción.',
      icon: UserRound,
      color: 'blue',
      tarjetas: [
        { etiqueta: 'Conductores Totales', dato: metricas?.conductoresTotal, tag: 'Registrados', color: 'blue', icon: UserRound },
        { etiqueta: 'Conductores Activos', dato: metricas?.conductoresActivos, tag: 'Habilitados', color: 'green', icon: CircleCheck },
      ],
    },
    {
      id: 'rutas',
      titulo: 'Rutas',
      descripcion: 'Estado de las rutas de recolección.',
      icon: Route,
      color: 'purple',
      tarjetas: [
        { etiqueta: 'Rutas Totales', dato: metricas?.rutasTotal, tag: 'Registradas', color: 'blue', icon: Route },
        { etiqueta: 'Rutas Activas', dato: metricas?.rutasActivas, tag: 'En operación', color: 'green', icon: CircleCheck },
        { etiqueta: 'Rutas Suspendidas', dato: metricas?.rutasSuspendidas, tag: 'Sin operar', color: 'red', icon: Ban },
      ],
    },
  ]

  return (
    <div className="admin-dash-page">
      <main className="admin-dash-container">
        <section className="admin-welcome-banner">
          <div className="admin-welcome-text">
            <div className="admin-welcome-badge">
              <span className="admin-welcome-dot" />
              Sistema Operativo Conectado
            </div>
            <h1>Bienvenido, {nombreUsuario}</h1>
            <p>
              Supervisa en tiempo real las operaciones de recolección y aseo en Buenaventura.
              Utiliza la barra lateral izquierda para acceder a los módulos de gestión.
            </p>
          </div>
          <img
            className="admin-welcome-landscape"
            src={welcomeLandscape}
            alt=""
            aria-hidden="true"
          />
        </section>

        <section className="admin-stats-section">
          <div className="admin-section-heading">
            <div className="admin-section-header">
              <h2 className="admin-section-title">Resumen Operativo</h2>
              <p className="admin-section-subtitle">
                Indicadores generales del sistema, organizados por módulos de gestión.
              </p>
            </div>
            <div className="admin-stats-actions">
              {errorMetricas && (
                <span className="admin-stats-error">
                  No se pudieron cargar los indicadores.
                </span>
              )}
              <button
                type="button"
                className="admin-stats-refresh"
                onClick={handleRecargarMetricas}
                disabled={cargandoMetricas}
              >
                <RefreshCw size={16} aria-hidden="true" />
                {cargandoMetricas ? 'Actualizando...' : 'Actualizar'}
              </button>
            </div>
          </div>

          <div className="admin-module-list">
            {secciones.map((seccion) => {
              const SectionIcon = seccion.icon
              return (
                <section className={`admin-module-row admin-module-row--${seccion.color}`} key={seccion.id}>
                  <div className="admin-module-intro">
                    <span className="admin-module-icon">
                      <SectionIcon size={30} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <div className="admin-module-copy">
                      <h3>{seccion.titulo}</h3>
                      <p>{seccion.descripcion}</p>
                    </div>
                  </div>

                  <div className={`admin-module-cards admin-module-cards--${seccion.tarjetas.length}`}>
                    {seccion.tarjetas.map((tarjeta) => {
                      const CardIcon = tarjeta.icon
                      return (
                        <article className={`admin-stat-card admin-stat-card--${tarjeta.color}`} key={tarjeta.etiqueta}>
                          <div className="admin-stat-header">
                            <span className="admin-stat-label">{tarjeta.etiqueta}</span>
                            <span className={`admin-stat-icon-wrap admin-stat-icon-wrap--${tarjeta.color}`}>
                              <CardIcon size={22} strokeWidth={2} aria-hidden="true" />
                            </span>
                          </div>
                          <div className="admin-stat-body">
                            <span className={`admin-stat-value admin-stat-value--${tarjeta.color}`}>
                              {valor(tarjeta.dato)}
                            </span>
                            <span className={`admin-stat-tag admin-stat-tag--${tarjeta.color}`}>
                              {tarjeta.tag}
                            </span>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        </section>

        <section className="admin-quick-access-section">
          <div className="admin-quick-card">
            <div className="admin-quick-card__info">
              <div className="admin-quick-card__icon">
                <UsersRound size={28} aria-hidden="true" />
              </div>
              <div>
                <h3 className="admin-quick-card__title">Gestión de Usuarios y Roles</h3>
                <p className="admin-quick-card__desc">
                  Consulta, registra funcionarios, actualiza documentos de identidad y gestiona roles en el sistema.
                </p>
              </div>
            </div>
            <Link to="/admin/usuarios" className="admin-quick-card__btn">
              Ir a Gestión de Usuarios <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <section className="admin-quick-access-section">
          <div className="admin-quick-card">
            <div className="admin-quick-card__info">
              <div className="admin-quick-card__icon">
                <Route size={28} aria-hidden="true" />
              </div>
              <div>
                <h3 className="admin-quick-card__title">Territorio y Rutas</h3>
                <p className="admin-quick-card__desc">
                  Administra la división territorial de Buenaventura y las rutas de recolección.
                </p>
              </div>
            </div>
            <Link to="/admin/rutas" className="admin-quick-card__btn">
              Ir a Rutas <span aria-hidden="true">→</span>
            </Link>
          </div>
        </section>

        <footer className="admin-dash-footer">
          Tura Limpia &copy; {new Date().getFullYear()} &mdash; Universidad del
          Pacífico &amp; Pazífico Limpio S.A.S. E.S.P. &bull; Buenaventura
        </footer>
      </main>
    </div>
  )
}

export default AdminDashboardPage
