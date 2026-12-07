export function BarriosTabla({
  barrios,
  procesandoId,
  onEditar,
  onAlternarEstado,
}) {
  return (
    <div className="tl-rutas-table-card">
      <table className="tl-rutas-table">
        <thead>
          <tr>
            <th>Barrio</th>
            <th>Comuna</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {barrios.map((barrio) => {
            const ocupado = procesandoId === barrio.id
            return (
              <tr
                key={barrio.id}
                className={!barrio.is_active ? 'tl-rutas-fila--inactiva' : ''}
              >
                <td>
                  <strong>{barrio.nombre}</strong>
                </td>
                <td>{barrio.comuna || 'Sin comuna'}</td>
                <td>
                  <span
                    className={`tl-rutas-estado ${
                      barrio.is_active
                        ? 'tl-rutas-estado--activa'
                        : 'tl-rutas-estado--suspendida'
                    }`}
                  >
                    <span className="tl-rutas-estado-dot" aria-hidden="true" />
                    {barrio.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td className="tl-rutas-acciones-cell">
                  <div className="tl-rutas-acciones">
                    <button
                      type="button"
                      className="tl-rutas-btn tl-rutas-btn--edit"
                      onClick={() => onEditar(barrio)}
                      disabled={ocupado}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className={`tl-rutas-btn ${
                        barrio.is_active
                          ? 'tl-rutas-btn--suspend'
                          : 'tl-rutas-btn--activate'
                      }`}
                      onClick={() => onAlternarEstado(barrio)}
                      disabled={ocupado}
                    >
                      {ocupado
                        ? 'Procesando...'
                        : barrio.is_active
                          ? 'Desactivar'
                          : 'Activar'}
                    </button>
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