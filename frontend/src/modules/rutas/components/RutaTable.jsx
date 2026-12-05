function identificarRuta(ruta) {
  return ruta.id ?? ruta.id_ruta ?? ruta.identificador ?? ''
}

export default function RutaTable({ rutas, tieneRutas, procesandoId, onConsultar, onEditar, onCambiarEstado }) {
  if (!rutas) {
    return <div className="tl-rutas-vacio"><p>Cargando rutas...</p></div>
  }

  if (!rutas.length) {
    return <div className="tl-rutas-vacio"><div className="tl-rutas-vacio-icon" aria-hidden="true">⌖</div><h2>{tieneRutas ? 'No se encontraron rutas asignadas' : 'No se han registrado rutas por el momento'}</h2><p>{tieneRutas ? 'Prueba con otro criterio de búsqueda.' : 'Las rutas registradas aparecerán aquí.'}</p></div>
  }

  return (
    <div className="tl-rutas-table-card">
      <table className="tl-rutas-table">
        <thead>
          <tr><th>Ruta</th><th>Estado</th><th className="tl-rutas-acciones-heading">Acciones</th></tr>
        </thead>
        <tbody>
          {rutas.map((ruta, index) => {
            const identificador = identificarRuta(ruta)
            const ocupado = procesandoId === identificador
            const activa = ruta.is_active !== false
            return (
              <tr key={identificador || index} className={!activa ? 'tl-rutas-fila--inactiva' : ''}>
                <td><strong>{ruta.nombre || 'Sin nombre registrado'}</strong></td>
                <td><span className={`tl-rutas-estado tl-rutas-estado--${activa ? 'activa' : 'suspendida'}`}><span className="tl-rutas-estado-dot" aria-hidden="true" />{activa ? 'Activa' : 'Suspendida'}</span></td>
                <td className="tl-rutas-acciones-cell">
                  <div className="tl-rutas-acciones">
                    <button type="button" className="tl-rutas-btn tl-rutas-btn--consulta" onClick={() => onConsultar(ruta)} disabled={ocupado}>Consultar</button>
                    <button type="button" className="tl-rutas-btn tl-rutas-btn--edit" onClick={() => onEditar(ruta)} disabled={ocupado}>Editar</button>
                    <button type="button" className={`tl-rutas-btn ${activa ? 'tl-rutas-btn--suspend' : 'tl-rutas-btn--activate'}`} onClick={() => onCambiarEstado(ruta)} disabled={ocupado}>
                      {ocupado ? 'Procesando...' : activa ? 'Suspender' : 'Activar'}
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
