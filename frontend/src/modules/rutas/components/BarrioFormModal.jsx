import { useCallback, useEffect, useMemo, useState } from 'react'
import { obtenerMensajeRuta } from '../services/rutasService'
import BarrioMapaSelector from './BarrioMapaSelector'

export default function BarrioFormModal({ barrio, onCerrar, onGuardar }) {
  const [form, setForm] = useState({
    nombre: '',
    comuna: '',
    descripcion: '',
    latitud_centro: '',
    longitud_centro: '',
  })
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    setForm({
      nombre: barrio?.nombre || '',
      comuna: barrio?.comuna || '',
      descripcion: barrio?.descripcion || '',
      latitud_centro: barrio?.latitud_centro ?? '',
      longitud_centro: barrio?.longitud_centro ?? '',
    })
    setError(null)
  }, [barrio])

  const coordenadasIniciales = useMemo(
    () => ({
      lat: barrio?.latitud_centro ?? null,
      lng: barrio?.longitud_centro ?? null,
    }),
    [barrio?.latitud_centro, barrio?.longitud_centro]
  )

  const cambiarCampo = (event) => {
    const { name, value } = event.target
    setForm((actual) => ({ ...actual, [name]: value }))
  }

  const seleccionarCoordenadas = useCallback((lat, lng) => {
    setForm((actual) => ({
      ...actual,
      latitud_centro: lat,
      longitud_centro: lng,
    }))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.nombre.trim()) {
      setError('El nombre del barrio es obligatorio.')
      return
    }

    const tieneLat = String(form.latitud_centro).trim() !== ''
    const tieneLng = String(form.longitud_centro).trim() !== ''
    if (tieneLat !== tieneLng) {
      setError('Debes indicar tanto latitud como longitud del centro.')
      return
    }

    setGuardando(true)
    setError(null)
    try {
      await onGuardar({
        nombre: form.nombre.trim(),
        comuna: form.comuna.trim() || null,
        descripcion: form.descripcion.trim() || null,
        latitud_centro: tieneLat ? Number(form.latitud_centro) : null,
        longitud_centro: tieneLng ? Number(form.longitud_centro) : null,
      })
    } catch (err) {
      setError(obtenerMensajeRuta(err))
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
        aria-labelledby="barrio-form-titulo"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="tl-rutas-modal-header">
          <div>
            <span className="tl-rutas-badge">Catálogo de barrios</span>
            <h2 id="barrio-form-titulo">
              {barrio ? 'Editar barrio' : 'Registrar barrio'}
            </h2>
          </div>
          <button
            type="button"
            className="tl-rutas-modal-close"
            onClick={onCerrar}
            aria-label="Cerrar"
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
          <label htmlFor="barrio-nombre">Nombre del barrio</label>
          <input
            id="barrio-nombre"
            name="nombre"
            type="text"
            value={form.nombre}
            onChange={cambiarCampo}
            disabled={guardando}
            maxLength={100}
            placeholder="Ejemplo: El Centro"
            autoFocus
          />

          <label htmlFor="barrio-comuna">Comuna o sector</label>
          <input
            id="barrio-comuna"
            name="comuna"
            type="text"
            value={form.comuna}
            onChange={cambiarCampo}
            disabled={guardando}
            maxLength={50}
            placeholder="Ejemplo: Comuna 3"
          />

          <label htmlFor="barrio-descripcion">Descripción</label>
          <textarea
            id="barrio-descripcion"
            name="descripcion"
            value={form.descripcion}
            onChange={cambiarCampo}
            disabled={guardando}
            maxLength={300}
            rows="2"
            placeholder="Referencia del barrio o sector"
          />

          <label>Ubicación en el mapa (haz clic para fijar el centro)</label>
          <BarrioMapaSelector
            latitud={form.latitud_centro}
            longitud={form.longitud_centro}
            coordenadasIniciales={coordenadasIniciales}
            onSeleccionarCoordenadas={seleccionarCoordenadas}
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
              {guardando
                ? 'Guardando...'
                : barrio
                  ? 'Guardar cambios'
                  : 'Registrar barrio'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}