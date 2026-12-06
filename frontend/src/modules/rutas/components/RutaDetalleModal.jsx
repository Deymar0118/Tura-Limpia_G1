import RutaMapaSelector, { normalizarPuntos } from './RutaMapaSelector'

export default function RutaDetalleModal({ ruta, onCerrar, onEditar }) {
  if (!ruta) return null

  const activa = typeof ruta.estado === 'string'
    ? ruta.estado.toLowerCase() === 'activa'
    : ruta.is_active !== false
  const puntos = normalizarPuntos(ruta.puntos)

  return (
    <div className="tl-rutas-modal-overlay" onClick={onCerrar}>
      <section
        className="tl-rutas-modal"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="tl-rutas-modal-header">
          <div>
            <span className="tl-rutas-badge">Consulta de ruta</span>
            <h2>{ruta.nombre || 'Ruta sin nombre'}</h2>
          </div>
          <button
            type="button"
            className="tl-rutas-modal-close"
            onClick={onCerrar}
            aria-label="Cerrar detalle"
          >
            ×
          </button>
        </header>

        <div className="tl-rutas-detalle">
          <div>
            <span>Código</span>
            <strong>{ruta.codigo || 'No disponible'}</strong>
          </div>
          <div>
            <span>Descripción</span>
            <strong>{ruta.descripcion || 'Sin descripción'}</strong>
          </div>
          <div>
            <span>Tipo de servicio</span>
            <strong>{ruta.tipo_servicio || 'No disponible'}</strong>
          </div>
          <div>
            <span>Estado</span>
            <strong>{activa ? 'Activa' : 'Suspendida'}</strong>
          </div>
          <div>
            <span>Puntos</span>
            <strong>{puntos.length}</strong>
          </div>
        </div>

        <RutaMapaSelector puntos={puntos} disabled soloLectura />

        <footer className="tl-rutas-modal-actions">
          <button
            type="button"
            className="tl-rutas-btn tl-rutas-btn--secondary"
            onClick={onCerrar}
          >
            Cerrar
          </button>
          {typeof onEditar === 'function' && (
            <button
              type="button"
              className="tl-rutas-btn tl-rutas-btn--primary"
              onClick={onEditar}
            >
              Editar
            </button>
          )}
        </footer>
      </section>
    </div>
  )
}