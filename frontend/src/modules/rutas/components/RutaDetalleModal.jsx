export default function RutaDetalleModal({ ruta, onCerrar, onEditar }) {
  if (!ruta) return null
  const identificador = ruta.id ?? ruta.id_ruta ?? ruta.identificador
  const activa = ruta.is_active !== false

  return (
    <div className="tl-rutas-modal-overlay" onClick={onCerrar}>
      <section className="tl-rutas-modal" role="dialog" aria-modal="true" aria-labelledby="ruta-detalle-titulo" onClick={(event) => event.stopPropagation()}>
        <header className="tl-rutas-modal-header">
          <div><span className="tl-rutas-badge">Consulta de ruta</span><h2 id="ruta-detalle-titulo">{ruta.nombre || 'Ruta sin nombre'}</h2></div>
          <button type="button" className="tl-rutas-modal-close" onClick={onCerrar} aria-label="Cerrar consulta">×</button>
        </header>
        <div className="tl-rutas-detalle">
          <div><span>Identificador</span><code>{identificador || 'No disponible'}</code></div>
          <div><span>Estado</span><strong>{activa ? 'Activa' : 'Suspendida'}</strong></div>
        </div>
        <footer className="tl-rutas-modal-actions">
          <button type="button" className="tl-rutas-btn tl-rutas-btn--secondary" onClick={onCerrar}>Cerrar</button>
          <button type="button" className="tl-rutas-btn tl-rutas-btn--primary" onClick={onEditar}>Editar</button>
        </footer>
      </section>
    </div>
  )
}
