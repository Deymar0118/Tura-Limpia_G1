function identificarRuta(ruta) {
  return ruta?.id ?? ruta?.id_ruta ?? ruta?.identificador ?? ''
}

function formatearNumero(ruta) {
  const valor = ruta?.numero ?? ruta?.codigo
  if (valor === undefined || valor === null || String(valor).trim() === '') return null
  return `#${String(valor).trim().replace(/^#/, '').padStart(2, '0')}`
}

function estaActiva(ruta) {
  if (typeof ruta?.estado === 'string') {
    return ruta.estado.toLowerCase() === 'activa'
  }
  return ruta?.is_active !== false
}

export default function RutaTable({
  rutas,
  tieneRutas,
  procesandoId,
  puedeGestionar = true,
  onConsultar,
  onEditar,
  onCambiarEstado,
}) {
  if (!rutas) {
    return (
      <div className="tl-rutas-vacio">
        <p>Cargando rutas...</p>
      </div>
    )
  }

  if (!rutas.length) {
    return (
      <div className="tl-rutas-vacio">
        <div className="tl-rutas-vacio-icon" aria-hidden="true">⌖</div>
        <h2>
          {tieneRutas ? 'No se encontraron rutas asignadas' : 'No se han registrado rutas por el momento'}
        </h2>
        <p>{tieneRutas ? 'Prueba con otro criterio de búsqueda.' : 'Las rutas registradas aparecerán aquí.'}</p>
      </div>
    )
  }

  return (
    <div className="tl-rutas-table-card">
      <table className="tl-rutas-table">
        <thead>
          <tr>
            <th>Ruta</th>
            <th>Tipo de servicio</th>
            <th>Estado</th>
            <th className="tl-rutas-acciones-heading">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {rutas.map((ruta, index) => {
            const id = identificarRuta(ruta)
            const numero = formatearNumero(ruta)
            const ocupado = procesandoId != null && procesandoId === id
            const activa = estaActiva(ruta)

            return (
              <tr
                key={id || `ruta-${index}`}
                className={!activa ? 'tl-rutas-fila--inactiva' : ''}
                onClick={() => onConsultar?.(ruta)}
              >
                <td>
                  <strong>
                    {numero && <span className="tl-rutas-numero">{numero} · </span>}
                    {ruta.nombre || 'Sin nombre registrado'}
                  </strong>
                </td>
                <td>{ruta.tipo_servicio || 'Sin tipo de servicio'}</td>
                <td>
                  <span className={`tl-rutas-estado tl-rutas-estado--${activa ? 'activa' : 'suspendida'}`}>
                    <span className="tl-rutas-estado-dot" aria-hidden="true" />
                    {activa ? 'Activa' : 'Suspendida'}
                  </span>
                </td>
                <td className="tl-rutas-acciones-cell">
                  <div className="tl-rutas-acciones">
                    <button
                      type="button"
                      className="tl-rutas-btn tl-rutas-btn--secondary"
                      onClick={(e) => {
                        e.stopPropagation()
                        onConsultar?.(ruta)
                      }}
                      disabled={ocupado}
                    >
                      Ver
                    </button>
                    {puedeGestionar && (
                      <>
                        <button
                          type="button"
                          className="tl-rutas-btn tl-rutas-btn--edit"
                          onClick={(e) => {
                            e.stopPropagation()
                            onEditar?.(ruta)
                          }}
                          disabled={ocupado}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className={`tl-rutas-btn ${activa ? 'tl-rutas-btn--suspend' : 'tl-rutas-btn--activate'}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            onCambiarEstado?.(ruta)
                          }}
                          disabled={ocupado}
                        >
                          {ocupado ? 'Procesando...' : activa ? 'Suspender' : 'Activar'}
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}