const ESTADOS = [
  { value: 'todas', label: 'Todos' },
  { value: 'activa', label: 'Activas' },
  { value: 'suspendida', label: 'Suspendidas' },
]

export default function RutaFilterBar({
  busqueda = '',
  onBusquedaChange,
  filtroEstado = 'todas',
  onFiltroEstadoChange,
  totalResultados = 0,
}) {
  return (
    <div className="tl-rutas-toolbar">
      <div className="tl-rutas-filtros">
        <div className="tl-rutas-search">
          <input
            type="search"
            placeholder="Buscar ruta por nombre, código o servicio..."
            value={busqueda}
            onChange={(e) => onBusquedaChange?.(e.target.value)}
            aria-label="Buscar rutas"
          />
          {busqueda && (
            <button
              type="button"
              onClick={() => onBusquedaChange?.('')}
              aria-label="Limpiar búsqueda"
            >
              ×
            </button>
          )}
        </div>

        <div className="tl-rutas-estado-filtros" role="group" aria-label="Filtrar por estado">
          {ESTADOS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              className={`tl-rutas-filtro-estado ${filtroEstado === value ? 'tl-rutas-filtro-estado--activo' : ''}`}
              onClick={() => onFiltroEstadoChange?.(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <span className="tl-rutas-total">
        {totalResultados} {totalResultados === 1 ? 'ruta' : 'rutas'}
      </span>
    </div>
  )
}