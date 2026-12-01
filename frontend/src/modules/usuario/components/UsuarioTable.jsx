import './UsuarioTable.css'

const ETIQUETAS_ROL = {
  admin: 'Admin',
  gerente: 'Gerente',
  trabajador: 'Trabajador',
  ciudadano: 'Ciudadano',
}

function obtenerIniciales(nombre = '') {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || '')
    .join('')
}

function formatearFecha(fechaIso) {
  if (!fechaIso) return 'Sin ingresos'
  const fecha = new Date(fechaIso)
  if (Number.isNaN(fecha.getTime())) return 'Sin ingresos'

  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(fecha)
}

export default function UsuarioTable({
  usuarios,
  cargando,
  procesandoId,
  rolesDisponibles,
  onAbrirAsignarPerfil,
  onSolicitarQuitarPerfil,
  onCambiarEstado,
}) {
  if (cargando) {
    return (
      <div className="tl-usuarios-vacio">
        <p>Cargando usuarios...</p>
      </div>
    )
  }

  if (!usuarios.length) {
    return (
      <div className="tl-usuarios-vacio">
        <p>No se encontraron usuarios con los filtros actuales.</p>
      </div>
    )
  }

  return (
    <div className="tl-usuarios-card">
      <table className="tl-usuarios-table">
        <thead>
          <tr>
            <th>Usuario</th>
            <th>Perfiles (Roles)</th>
            <th>Último acceso</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((usuario) => {
            const estaOcupado = procesandoId === usuario.id
            const rolesAsignados = Array.isArray(usuario.roles) ? usuario.roles : []
            const tieneTodosLosRoles = rolesAsignados.length >= rolesDisponibles.length

            return (
              <tr
                key={usuario.id}
                className={!usuario.is_active ? 'tl-usuarios-fila--inactiva' : ''}
              >
                <td>
                  <div className="tl-usuario-info">
                    <span className="tl-usuario-avatar" aria-hidden="true">
                      {obtenerIniciales(usuario.nombre)}
                    </span>
                    <div className="tl-usuario-textos">
                      <span className="tl-usuario-nombre">{usuario.nombre}</span>
                      <span className="tl-usuario-email">{usuario.email}</span>
                    </div>
                  </div>
                </td>

                <td>
                  <div className="tl-usuario-roles">
                    {rolesAsignados.length > 0 ? (
                      rolesAsignados.map((rol) => {
                        const rolNormalizado = String(rol).toLowerCase()
                        return (
                          <span
                            key={rol}
                            className={`tl-rol-pill tl-rol-pill--${rolNormalizado}`}
                          >
                            <span>{ETIQUETAS_ROL[rolNormalizado] || rol}</span>
                            <button
                              type="button"
                              className="tl-rol-quitar"
                              title={`Quitar perfil ${ETIQUETAS_ROL[rolNormalizado] || rol}`}
                              aria-label={`Quitar perfil ${ETIQUETAS_ROL[rolNormalizado] || rol} a ${usuario.nombre}`}
                              disabled={!usuario.is_active || estaOcupado}
                              onClick={() => onSolicitarQuitarPerfil(usuario, rol)}
                            >
                              ×
                            </button>
                          </span>
                        )
                      })
                    ) : (
                      <span className="tl-usuario-email">Sin perfiles</span>
                    )}

                    {usuario.is_active && !tieneTodosLosRoles && (
                      <button
                        type="button"
                        className="tl-btn-asignar"
                        disabled={estaOcupado}
                        onClick={() => onAbrirAsignarPerfil(usuario)}
                      >
                        + Asignar
                      </button>
                    )}
                  </div>
                </td>

                <td className="tl-usuario-fecha">{formatearFecha(usuario.last_login)}</td>

                <td>
                  <span
                    className={`tl-estado-pill ${
                      usuario.is_active ? 'tl-estado-pill--activo' : 'tl-estado-pill--inactivo'
                    }`}
                  >
                    {usuario.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>

                <td>
                  <button
                    type="button"
                    className={`tl-btn-estado ${
                      usuario.is_active ? 'tl-btn-estado--desactivar' : 'tl-btn-estado--activar'
                    }`}
                    disabled={estaOcupado}
                    onClick={() => onCambiarEstado(usuario)}
                  >
                    {estaOcupado
                      ? 'Actualizando...'
                      : usuario.is_active
                        ? 'Desactivar'
                        : 'Activar'}
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
