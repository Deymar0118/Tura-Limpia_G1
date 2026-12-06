import { Link } from 'react-router-dom'
import { getUsuario, ETIQUETA_ROL } from '../../../app/session'
import AdminTopbar from '../../dashboard/components/AdminTopbar'
import './CiudadanoDashboardPage.css'

function obtenerInicial(texto) {
  const limpio = typeof texto === 'string' ? texto.trim() : ''
  return limpio ? limpio.charAt(0).toUpperCase() : 'C'
}

function formatearEtiquetaRol(rol) {
  return ETIQUETA_ROL[rol] || rol
}

function CiudadanoDashboardPage() {
  const usuario = getUsuario()

  const nombreUsuario = usuario?.nombre || 'Ciudadano'
  const emailUsuario = usuario?.email ?? null
  const rolesUsuario = Array.isArray(usuario?.roles) ? usuario.roles : []
  const estaActivo = Boolean(usuario?.isActive ?? usuario?.is_active)
  const inicialNombre = obtenerInicial(nombreUsuario)

  return (
    <div className="ciudadano-dash-page">
      <AdminTopbar />

      <main className="ciudadano-dash-container">
        {/* Banner de Bienvenida */}
        <section className="ciudadano-welcome-banner">
          <div className="ciudadano-welcome-text">
            <div className="ciudadano-welcome-top">
              <span className="ciudadano-brand-pill">Tura Limpia &bull; Portal Ciudadano</span>
              <span className="ciudadano-welcome-badge">
                <span className="ciudadano-welcome-dot" />
                Módulo en diseño
              </span>
            </div>

            <h1>Bienvenido, {nombreUsuario}</h1>

            <p>
              Tu espacio ciudadano en Tura Limpia se encuentra actualmente en etapa
              de diseño. Pronto podrás consultar horarios de recolección y realizar
              seguimientos en Buenaventura.
            </p>
          </div>
        </section>

        {/* Información del Usuario y Aviso de Módulo en Diseño */}
        <section className="ciudadano-info-section">
          <div className="ciudadano-profile-card">
            <div className="ciudadano-profile-card__top">
              <div className="ciudadano-profile-avatar-lg" aria-hidden="true">
                {inicialNombre}
              </div>

              <div className="ciudadano-profile-heading">
                <h2 className="ciudadano-section-title">Información del Usuario</h2>
                <p className="ciudadano-section-subtitle">
                  Datos básicos asociados a tu sesión actual
                </p>
              </div>
            </div>

            <dl className="ciudadano-user-grid">
              <div className="ciudadano-user-item">
                <dt>Nombre</dt>
                <dd>{nombreUsuario}</dd>
              </div>

              <div className="ciudadano-user-item">
                <dt>Correo electrónico</dt>
                <dd>{emailUsuario || 'No registrado'}</dd>
              </div>

              <div className="ciudadano-user-item">
                <dt>Roles asignados</dt>
                <dd>
                  {rolesUsuario.length > 0 ? (
                    <div className="ciudadano-roles-inline">
                      {rolesUsuario.map((rol, idx) => (
                        <span key={`${rol}-${idx}`} className="ciudadano-role-chip">
                          {formatearEtiquetaRol(rol)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    'Sin rol en sesión'
                  )}
                </dd>
              </div>

              <div className="ciudadano-user-item">
                <dt>Estado de cuenta</dt>
                <dd>
                  <span
                    className={`ciudadano-status-tag ${
                      estaActivo
                        ? 'ciudadano-status-tag--active'
                        : 'ciudadano-status-tag--inactive'
                    }`}
                  >
                    {estaActivo ? 'Activa' : 'Inactiva'}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="ciudadano-design-notice" role="status">
              <span className="ciudadano-design-notice__icon" aria-hidden="true">
                i
              </span>
              <div>
                <strong>Vista en diseño:</strong> Las funciones interactivas para
                ciudadanos aún están en construcción y no muestran métricas ni
                indicadores operativos en esta etapa.
              </div>
            </div>

            <div className="ciudadano-actions-row">
              <Link to="/rutas" className="ciudadano-rutas-btn">
                Consultar rutas y recorridos &rarr;
              </Link>
            </div>
          </div>
        </section>

        <footer className="ciudadano-dash-footer">
          Tura Limpia &copy; {new Date().getFullYear()} &mdash; Universidad del
          Pacífico &amp; Pazífico Limpio S.A.S. E.S.P. &bull; Buenaventura
        </footer>
      </main>
    </div>
  )
}

export default CiudadanoDashboardPage
