export default function RutaFilterBar({ busqueda, onBusquedaChange, filtroEstado, onFiltroEstadoChange, totalResultados }) {
  return (
    <div className="tl-rutas-toolbar">
      <div className="tl-rutas-filtros">
        <label className="tl-rutas-search">
          <span className="tl-rutas-sr-only">Buscar ruta por nombre o identificador</span>
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar por nombre o identificador..."
            value={busqueda}
            onChange={(event) => onBusquedaChange(event.target.value)}
            aria-label="Buscar ruta por nombre o identificador"
          />

        </label>
        <div className="tl-rutas-estado-filtros" role="group" aria-label="Filtrar rutas por estado">
          {[
            ['todas', 'Todas'],
            ['activa', 'Activas'],
            ['suspendida', 'Suspendidas'],
          ].map(([valor, etiqueta]) => (
            <button
              key={valor}
              type="button"
              className={`tl-rutas-filtro-estado ${filtroEstado === valor ? 'tl-rutas-filtro-estado--activo' : ''}`}
              onClick={() => onFiltroEstadoChange(valor)}
              aria-pressed={filtroEstado === valor}
            >
              {etiqueta}
            </button>
          ))}
        </div>
      </div>
      <span className="tl-rutas-total">{totalResultados} {totalResultados === 1 ? 'ruta' : 'rutas'}</span>
    </div>
  )
}
