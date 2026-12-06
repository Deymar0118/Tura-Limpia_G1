import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const CENTRO_BUENAVENTURA = [3.8801, -77.0312]
const PASO_PAN_PX = 120

export default function BarrioMapaSelector({
  latitud,
  longitud,
  coordenadasIniciales,
  onSeleccionarCoordenadas,
}) {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const onSeleccionarRef = useRef(onSeleccionarCoordenadas)

  useEffect(() => {
    onSeleccionarRef.current = onSeleccionarCoordenadas
  }, [onSeleccionarCoordenadas])

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return

    const latInicial =
      coordenadasIniciales?.lat != null
        ? Number(coordenadasIniciales.lat)
        : CENTRO_BUENAVENTURA[0]
    const lngInicial =
      coordenadasIniciales?.lng != null
        ? Number(coordenadasIniciales.lng)
        : CENTRO_BUENAVENTURA[1]

    const map = L.map(mapContainerRef.current, {
      center: [latInicial, lngInicial],
      zoom: 13,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map)

    const handleMapClick = (event) => {
      const lat = Number(event.latlng.lat.toFixed(6))
      const lng = Number(event.latlng.lng.toFixed(6))
      onSeleccionarRef.current(lat, lng)
    }

    map.on('click', handleMapClick)
    mapRef.current = map

    const timer = window.setTimeout(() => {
      map.invalidateSize()
    }, 100)

    return () => {
      window.clearTimeout(timer)
      map.off('click', handleMapClick)
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [coordenadasIniciales?.lat, coordenadasIniciales?.lng])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    if (markerRef.current) {
      map.removeLayer(markerRef.current)
      markerRef.current = null
    }

    const lat = Number(latitud)
    const lng = Number(longitud)
    if (
      latitud !== '' &&
      longitud !== '' &&
      !Number.isNaN(lat) &&
      !Number.isNaN(lng)
    ) {
      markerRef.current = L.circleMarker([lat, lng], {
        radius: 9,
        color: '#046d4f',
        weight: 2,
        fillColor: '#10b981',
        fillOpacity: 0.9,
      }).addTo(map)
      map.panTo([lat, lng], { animate: true })
    }
  }, [latitud, longitud])

  const moverMapa = (dx, dy) => {
    mapRef.current?.panBy([dx, dy], { animate: true })
  }

  const centrarBuenaventura = () => {
    mapRef.current?.setView(CENTRO_BUENAVENTURA, 13, { animate: true })
  }

  return (
    <div className="tl-rutas-mapa-box">
      <div className="tl-rutas-mapa-wrapper">
        <div ref={mapContainerRef} className="tl-rutas-mapa" />
        <div
          className="tl-rutas-pad-direcciones"
          role="group"
          aria-label="Mover mapa en direcciones"
        >
          <button
            type="button"
            className="tl-rutas-dir-btn tl-rutas-dir-btn--arriba"
            onClick={() => moverMapa(0, -PASO_PAN_PX)}
            aria-label="Mover arriba"
          >
            ↑
          </button>
          <button
            type="button"
            className="tl-rutas-dir-btn tl-rutas-dir-btn--izquierda"
            onClick={() => moverMapa(-PASO_PAN_PX, 0)}
            aria-label="Mover izquierda"
          >
            ←
          </button>
          <button
            type="button"
            className="tl-rutas-dir-btn tl-rutas-dir-btn--centro"
            onClick={centrarBuenaventura}
            aria-label="Centrar Buenaventura"
          >
            •
          </button>
          <button
            type="button"
            className="tl-rutas-dir-btn tl-rutas-dir-btn--derecha"
            onClick={() => moverMapa(PASO_PAN_PX, 0)}
            aria-label="Mover derecha"
          >
            →
          </button>
          <button
            type="button"
            className="tl-rutas-dir-btn tl-rutas-dir-btn--abajo"
            onClick={() => moverMapa(0, PASO_PAN_PX)}
            aria-label="Mover abajo"
          >
            ↓
          </button>
        </div>
      </div>
      <span className="tl-rutas-form-helper">
        Coordenadas:{' '}
        {latitud !== '' && longitud !== ''
          ? `${latitud}, ${longitud}`
          : 'Sin coordenadas seleccionadas (opcional)'}
      </span>
    </div>
  )
}