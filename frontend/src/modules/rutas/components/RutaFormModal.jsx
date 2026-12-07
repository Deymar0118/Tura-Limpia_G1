import { useEffect, useState } from 'react'
import RutaMapaSelector, {
  distanciaGrados,
  esCoordenadaValida,
  normalizarPuntos,
} from './RutaMapaSelector'

const FORM_INICIAL = { nombre: '', descripcion: '', tipo_servicio: '' }
const DISTANCIA_MINIMA_DUPLICADO = 0.00025

function construirPuntoBarrio(barrio, orden) {
  return {
    orden,
    latitud: Number(Number(barrio.latitud_centro).toFixed(6)),
    longitud: Number(Number(barrio.longitud_centro).toFixed(6)),
    tipo_punto: 'paso',
    barrio_id: barrio.id,
    etiqueta: barrio.nombre,
  }
}

export default function RutaFormModal({ ruta, barriosDisponibles = [], onCerrar, onGuardar }) {
  const [form, setForm] = useState(FORM_INICIAL)
  const [barriosSel, setBarriosSel] = useState([])
  const [puntos, setPuntos] = useState([])
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    setForm({
      nombre: ruta?.nombre || '',
      descripcion: ruta?.descripcion || '',
      tipo_servicio: ruta?.tipo_servicio || '',
    })

    let barriosIniciales = []
    if (Array.isArray(ruta?.barrios) && ruta.barrios.length > 0) {
      barriosIniciales = ruta.barrios
    } else if (Array.isArray(ruta?.barrio_ids) && ruta.barrio_ids.length > 0) {
      const ids = new Set(ruta.barrio_ids.map(String))
      barriosIniciales = barriosDisponibles.filter((b) => ids.has(String(b.id)))
    }

    setBarriosSel(barriosIniciales)
    setPuntos(normalizarPuntos(ruta?.puntos))
    setError(null)
  }, [ruta, barriosDisponibles])

  const cambiarCampo = (campo) => (e) => {
    setForm((prev) => ({ ...prev, [campo]: e.target.value }))
  }

  const sincronizarPuntosYBarrios = (nuevosPuntos) => {
    const listaNormalizada = normalizarPuntos(nuevosPuntos)
    setPuntos(listaNormalizada)

    const idsActivos = new Set(
      listaNormalizada
        .map((p) => p.barrio_id)
        .filter((id) => id != null)
        .map(String),
    )

    setBarriosSel((prev) => prev.filter((b) => idsActivos.has(String(b.id))))
  }

  const seleccionarBarrio = (e) => {
    const id = e.target.value
    e.target.value = ''
    if (!id || guardando) return

    const barrio = barriosDisponibles.find((b) => String(b.id) === String(id))
    if (!barrio) return

    if (!barriosSel.some((b) => String(b.id) === String(barrio.id))) {
      setBarriosSel((prev) => [...prev, barrio])
    }

    if (!esCoordenadaValida(barrio.latitud_centro, barrio.longitud_centro)) return

    const lat = Number(Number(barrio.latitud_centro).toFixed(6))
    const lng = Number(Number(barrio.longitud_centro).toFixed(6))

    setPuntos((prev) => {
      const base = normalizarPuntos(prev)
      const duplicado = base.some(
        (p) =>
          (p.barrio_id != null && String(p.barrio_id) === String(barrio.id)) ||
          distanciaGrados(lat, lng, p.latitud, p.longitud) <= DISTANCIA_MINIMA_DUPLICADO,
      )
      if (duplicado) return base

      return normalizarPuntos([...base, construirPuntoBarrio(barrio, base.length + 1)])
    })
  }

  const quitarBarrio = (barrioId) => {
    if (guardando) return
    setBarriosSel((prev) => prev.filter((x) => String(x.id) !== String(barrioId)))
    setPuntos((prev) =>
      normalizarPuntos(prev.filter((p) => String(p.barrio_id) !== String(barrioId))),
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (guardando) return

    if (!form.nombre.trim() || !form.tipo_servicio.trim()) {
      setError('El nombre y el tipo de servicio son obligatorios.')
      return
    }

    const puntosListos = normalizarPuntos(puntos)
    if (puntosListos.length < 2) {
      setError('Selecciona al menos 2 puntos en el mapa (inicio y fin) para trazar la ruta.')
      return
    }

    setGuardando(true)
    setError(null)

    try {
      const barrioIds = Array.from(
        new Set([
          ...barriosSel.map((b) => b.id).filter((id) => id != null),
          ...puntosListos.map((p) => p.barrio_id).filter((id) => id != null),
        ]),
      )

      await onGuardar({
        nombre: form.nombre.trim(),
        descripcion: form.descripcion.trim() || null,
        tipo_servicio: form.tipo_servicio.trim(),
        barrio_ids: barrioIds,
        puntos: puntosListos,
      })
    } catch (err) {
      setError(err?.message || 'No fue posible guardar la ruta.')
    } finally {
      setGuardando(false)
    }
  }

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
            <span className="tl-rutas-badge">Gestión de rutas</span>
            <h2>{ruta ? 'Editar ruta' : 'Registrar ruta'}</h2>
          </div>
          <button
            type="button"
            className="tl-rutas-modal-close"
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        </header>

        {error && (
          <div className="tl-rutas-form-error" role="alert">
            {error}
          </div>
        )}

        <form className="tl-rutas-form" onSubmit={handleSubmit}>
          <label htmlFor="ruta-nombre">Nombre de la ruta</label>
          <input
            id="ruta-nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={cambiarCampo('nombre')}
            disabled={guardando}
            maxLength={100}
          />

          <label htmlFor="ruta-descripcion">Descripción</label>
          <textarea
            id="ruta-descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={cambiarCampo('descripcion')}
            disabled={guardando}
            maxLength={500}
            rows="3"
          />

          <label htmlFor="ruta-barrios">Barrios y sectores</label>
          <div className="tl-rutas-barrios-control">
            <select
              id="ruta-barrios"
              defaultValue=""
              onChange={seleccionarBarrio}
              disabled={guardando || !barriosDisponibles.length}
            >
              <option value="">
                {barriosDisponibles.length
                  ? 'Seleccionar barrio'
                  : 'Catálogo de barrios no disponible'}
              </option>
              {barriosDisponibles.map((b) => {
                const yaSeleccionado = barriosSel.some((sel) => String(sel.id) === String(b.id))
                return (
                  <option key={b.id} value={b.id} disabled={yaSeleccionado}>
                    {yaSeleccionado ? `${b.nombre} (seleccionado)` : b.nombre}
                  </option>
                )
              })}
            </select>
          </div>

          {barriosSel.length > 0 && (
            <div className="tl-rutas-chips">
              {barriosSel.map((b) => (
                <span className="tl-rutas-chip" key={b.id}>
                  {b.nombre}
                  <button
                    type="button"
                    onClick={() => quitarBarrio(b.id)}
                    disabled={guardando}
                    aria-label={`Quitar ${b.nombre}`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <RutaMapaSelector
            barriosDisponibles={barriosDisponibles}
            puntos={puntos}
            onChangePuntos={sincronizarPuntosYBarrios}
            disabled={guardando}
          />

          <label htmlFor="ruta-tipo-servicio">Tipo de servicio</label>
          <input
            id="ruta-tipo-servicio"
            name="tipo_servicio"
            type="text"
            value={form.tipo_servicio}
            onChange={cambiarCampo('tipo_servicio')}
            disabled={guardando}
            maxLength={50}
          />

          <footer className="tl-rutas-modal-actions">
            <button
              type="button"
              className="tl-rutas-btn tl-rutas-btn--secondary"
              onClick={onCerrar}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="tl-rutas-btn tl-rutas-btn--primary"
              disabled={guardando}
            >
              {guardando ? 'Guardando...' : ruta ? 'Guardar cambios' : 'Registrar ruta'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}