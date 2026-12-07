import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export const CENTRO_BUENAVENTURA = [3.8801, -77.0312]
const RADIO_PUNTO_DUPLICADO = 0.00025
const RADIO_BARRIO = 0.015
const PASO_PX = 120

export function esCoordenadaValida(lat, lng) {
  const nLat = Number(lat)
  const nLng = Number(lng)
  return Number.isFinite(nLat) && Number.isFinite(nLng) && Math.abs(nLat) <= 90 && Math.abs(nLng) <= 180
}

export function distanciaGrados(lat1, lng1, lat2, lng2) {
  return Math.hypot(Number(lat1) - Number(lat2), Number(lng1) - Number(lng2))
}

export function normalizarPuntos(puntos = []) {
  if (!Array.isArray(puntos)) return []

  const ordenados = puntos
    .filter((p) => p && esCoordenadaValida(p.latitud, p.longitud))
    .map((p, i) => ({
      ...p,
      orden: Number.isFinite(Number(p.orden)) ? Number(p.orden) : i + 1,
      latitud: Number(Number(p.latitud).toFixed(6)),
      longitud: Number(Number(p.longitud).toFixed(6)),
    }))
    .sort((a, b) => a.orden - b.orden)

  return ordenados.map((punto, i, arr) => ({
    ...punto,
    orden: i + 1,
    tipo_punto: arr.length === 1 || i === 0 ? 'inicio' : i === arr.length - 1 ? 'fin' : 'paso',
    barrio_id: punto.barrio_id ?? null,
    etiqueta: typeof punto.etiqueta === 'string' && punto.etiqueta.trim()
      ? punto.etiqueta.trim()
      : `Punto ${i + 1}`,
  }))
}

function buscarBarrioCercano(lat, lng, barrios = []) {
  if (!Array.isArray(barrios)) return null
  let mejor = null
  let menorDist = Infinity

  for (const b of barrios) {
    if (!b || !esCoordenadaValida(b.latitud_centro, b.longitud_centro)) continue
    const d = distanciaGrados(lat, lng, b.latitud_centro, b.longitud_centro)
    if (d < menorDist) {
      menorDist = d
      mejor = b
    }
  }
  return mejor && menorDist <= RADIO_BARRIO ? mejor : null
}

function yaExistePunto(lat, lng, puntos = [], barrioId = null) {
  return puntos.some((p) => {
    if (barrioId != null && p.barrio_id != null && String(p.barrio_id) === String(barrioId)) {
      return true
    }
    return distanciaGrados(lat, lng, p.latitud, p.longitud) <= RADIO_PUNTO_DUPLICADO
  })
}

async function obtenerRutaPorCarretera(coords, signal) {
  if (!Array.isArray(coords) || coords.length < 2) return coords

  // OSRM espera longitud,latitud separados por punto y coma
  const waypoints = coords.map(([lat, lng]) => `${lng},${lat}`).join(';')
  const url = `https://router.project-osrm.org/route/v1/driving/${waypoints}?overview=full&geometries=geojson`

  const res = await fetch(url, { signal })
  if (!res.ok) return coords

  const data = await res.json()
  const geometry = data?.routes?.[0]?.geometry?.coordinates
  if (!Array.isArray(geometry) || geometry.length < 2) return coords

  // GeoJSON viene como [lng, lat] -> Leaflet usa [lat, lng]
  return geometry
    .filter(([lng, lat]) => esCoordenadaValida(lat, lng))
    .map(([lng, lat]) => [Number(lat), Number(lng)])
}

export default function RutaMapaSelector({
  barriosDisponibles = [],
  puntos = [],
  onChangePuntos,
  disabled = false,
  soloLectura = false,
}) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)
  const fitAplicadoRef = useRef(false)
  const [trazoVial, setTrazoVial] = useState([])

  const bloqueado = Boolean(disabled || soloLectura)
  const listaPuntos = useMemo(() => normalizarPuntos(puntos), [puntos])

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    let map = null
    let timer = null

    try {
      map = L.map(containerRef.current, { center: CENTRO_BUENAVENTURA, zoom: 13 })
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(map)

      layerRef.current = L.layerGroup().addTo(map)
      mapRef.current = map

      timer = window.setTimeout(() => {
        mapRef.current?.invalidateSize()
      }, 120)
    } catch {
      mapRef.current = null
    }

    return () => {
      if (timer) window.clearTimeout(timer)
      if (map) {
        map.off()
        map.remove()
      }
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    const alClic = (e) => {
      if (bloqueado || typeof onChangePuntos !== 'function') return

      const lat = Number(e?.latlng?.lat?.toFixed(6))
      const lng = Number(e?.latlng?.lng?.toFixed(6))
      if (!esCoordenadaValida(lat, lng)) return

      const barrio = buscarBarrioCercano(lat, lng, barriosDisponibles)
      if (yaExistePunto(lat, lng, listaPuntos, barrio?.id ?? null)) return

      const nuevo = {
        orden: listaPuntos.length + 1,
        latitud: lat,
        longitud: lng,
        tipo_punto: listaPuntos.length === 0 ? 'inicio' : 'fin',
        barrio_id: barrio ? barrio.id : null,
        etiqueta: barrio ? `Punto en ${barrio.nombre}` : `Punto ${listaPuntos.length + 1}`,
      }

      onChangePuntos(normalizarPuntos([...listaPuntos, nuevo]))
    }

    map.on('click', alClic)
    return () => map.off('click', alClic)
  }, [bloqueado, onChangePuntos, barriosDisponibles, listaPuntos])

  useEffect(() => {
    const coordsBase = listaPuntos.map((p) => [p.latitud, p.longitud])
    if (coordsBase.length < 2) {
      setTrazoVial(coordsBase)
      return
    }

    const controller = new AbortController()
    setTrazoVial(coordsBase)

    obtenerRutaPorCarretera(coordsBase, controller.signal)
      .then((lineaVial) => {
        if (!controller.signal.aborted) {
          setTrazoVial(lineaVial)
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTrazoVial(coordsBase)
        }
      })

    return () => controller.abort()
  }, [listaPuntos])

  useEffect(() => {
    const map = mapRef.current
    const group = layerRef.current
    if (!map || !group) return

    try {
      group.clearLayers()
      const bounds = []

      if (Array.isArray(barriosDisponibles)) {
        for (const b of barriosDisponibles) {
          if (!b || !esCoordenadaValida(b.latitud_centro, b.longitud_centro)) continue
          const coord = [Number(b.latitud_centro), Number(b.longitud_centro)]
          const seleccionado = listaPuntos.some(
            (p) => p.barrio_id != null && String(p.barrio_id) === String(b.id),
          )
          bounds.push(coord)

          L.circleMarker(coord, {
            radius: 6,
            color: seleccionado ? '#64748b' : '#0077b6',
            weight: 1.5,
            fillColor: seleccionado ? '#94a3b8' : '#0077b6',
            fillOpacity: seleccionado ? 0.15 : 0.25,
          })
            .bindTooltip(seleccionado ? `Seleccionado: ${b.nombre}` : `Barrio: ${b.nombre}`, {
              direction: 'top',
            })
            .addTo(group)
        }
      }

      const coords = listaPuntos.map((p) => [p.latitud, p.longitud])
      bounds.push(...coords)

      const lineaDibujar = trazoVial.length >= 2 ? trazoVial : coords
      if (lineaDibujar.length >= 2) {
        L.polyline(lineaDibujar, { color: '#046d4f', weight: 4, opacity: 0.9 }).addTo(group)
      }

      listaPuntos.forEach((p, i) => {
        const esInicio = i === 0
        const esFin = listaPuntos.length > 1 && i === listaPuntos.length - 1
        const color = esInicio ? '#10b981' : esFin ? '#b42318' : '#0077b6'

        L.circleMarker([p.latitud, p.longitud], {
          radius: esInicio || esFin ? 9 : 7,
          color,
          weight: 2,
          fillColor: color,
          fillOpacity: 0.9,
        })
          .bindTooltip(`${p.orden}. ${p.etiqueta}`, { direction: 'top' })
          .addTo(group)
      })

      if (bounds.length > 0 && !fitAplicadoRef.current) {
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 15 })
        fitAplicadoRef.current = true
      }
      if (coords.length === 0) {
        fitAplicadoRef.current = false
      }
    } catch {
      // Evita fallos visuales por coordenadas inconsistentes
    }
  }, [barriosDisponibles, listaPuntos, trazoVial])

  const mover = (dx, dy) => mapRef.current?.panBy([dx, dy], { animate: true })

  const deshacer = () => {
    if (bloqueado || !listaPuntos.length || typeof onChangePuntos !== 'function') return
    onChangePuntos(normalizarPuntos(listaPuntos.slice(0, -1)))
  }

  const limpiar = () => {
    if (bloqueado || !listaPuntos.length || typeof onChangePuntos !== 'function') return
    fitAplicadoRef.current = false
    setTrazoVial([])
    onChangePuntos([])
  }

  return (
    <div className="tl-rutas-mapa-box">
      <div className="tl-rutas-mapa-wrapper">
        <div ref={containerRef} className="tl-rutas-mapa" />
        <div className="tl-rutas-pad-direcciones" role="group" aria-label="Mover mapa">
          <button type="button" className="tl-rutas-dir-btn tl-rutas-dir-btn--arriba" onClick={() => mover(0, -PASO_PX)}>↑</button>
          <button type="button" className="tl-rutas-dir-btn tl-rutas-dir-btn--izquierda" onClick={() => mover(-PASO_PX, 0)}>←</button>
          <button type="button" className="tl-rutas-dir-btn tl-rutas-dir-btn--centro" onClick={() => mapRef.current?.setView(CENTRO_BUENAVENTURA, 13)}>•</button>
          <button type="button" className="tl-rutas-dir-btn tl-rutas-dir-btn--derecha" onClick={() => mover(PASO_PX, 0)}>→</button>
          <button type="button" className="tl-rutas-dir-btn tl-rutas-dir-btn--abajo" onClick={() => mover(0, PASO_PX)}>↓</button>
        </div>
      </div>

      <div className="tl-rutas-mapa-acciones">
        <span className="tl-rutas-form-helper">
          {soloLectura
            ? `Recorrido registrado (${listaPuntos.length} ${listaPuntos.length === 1 ? 'punto' : 'puntos'}).`
            : `Clic en el mapa para trazar (${listaPuntos.length} ${listaPuntos.length === 1 ? 'punto' : 'puntos'}).`}
        </span>
        {!soloLectura && (
          <div className="tl-rutas-mapa-btns">
            <button
              type="button"
              className="tl-rutas-btn tl-rutas-btn--secondary"
              onClick={deshacer}
              disabled={bloqueado || !listaPuntos.length}
            >
              Deshacer
            </button>
            <button
              type="button"
              className="tl-rutas-btn tl-rutas-btn--secondary"
              onClick={limpiar}
              disabled={bloqueado || !listaPuntos.length}
            >
              Limpiar
            </button>
          </div>
        )}
      </div>
    </div>
  )
}