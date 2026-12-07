export function BarriosToolbar({
  busqueda,
  onBusquedaChange,
  filtroActivo,
  onFiltroActivoChange,
  total,
}) {
  return (
    <div className="tl-rutas-toolbar">
      <div className="tl-rutas-filtros">
        <label className="tl-rutas-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            placeholder="Buscar barrio o comuna..."
            value={busqueda}
            onChange={(e) => onBusquedaChange(e.target.value)}
          />
        </label>
        <div
          className="tl-rutas-estado-filtros"
          role="group"
          aria-label="Filtrar barrios"
        >
          {[
            ['todos', 'Todos'],
            ['activos', 'Activos'],
            ['inactivos', 'Inactivos'],
          ].map(([valor, etiqueta]) => (
            <button
              key={valor}
              type="button"
              className={`tl-rutas-filtro-estado ${
                filtroActivo === valor ? 'tl-rutas-filtro-estado--activo' : ''
              }`}
              onClick={() => onFiltroActivoChange(valor)}
            >
              {etiqueta}
            </button>
          ))}
        </div>
      </div>
      <span className="tl-rutas-total">
        {total} {total === 1 ? 'barrio' : 'barrios'}
      </span>
    </div>
  )
}