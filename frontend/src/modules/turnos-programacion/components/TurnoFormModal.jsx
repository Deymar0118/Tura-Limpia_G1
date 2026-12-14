import { useState } from 'react'
import {
  actualizarTurno,
  formatearHora,
  obtenerMensajeTurno,
  registrarTurno,
} from '../services/turnosService'

const HORARIOS_SUGERIDOS_TURNO = {
  Mañana: { hora_inicio: '07:00', hora_fin: '12:00' },
  Tarde: { hora_inicio: '13:00', hora_fin: '18:00' },
  Noche: { hora_inicio: '19:00', hora_fin: '23:59' },
}

const OPCIONES_NOMBRE_TURNO = Object.keys(HORARIOS_SUGERIDOS_TURNO)

/**
 * Modal para crear o editar un turno operativo (nombre, hora inicio/fin y descripción).
 */
export default function TurnoFormModal({
  turnoAEditar = null,
  onCerrar,
  onGuardadoExitoso,
}) {
  const esEdicion = Boolean(turnoAEditar)
  const nombreActual = turnoAEditar?.nombre?.trim() || ''
  const opcionesNombre =
    nombreActual && !OPCIONES_NOMBRE_TURNO.includes(nombreActual)
      ? [nombreActual, ...OPCIONES_NOMBRE_TURNO]
      : OPCIONES_NOMBRE_TURNO

  const [form, setForm] = useState(() => ({
    nombre: turnoAEditar?.nombre || '',
    hora_inicio: formatearHora(turnoAEditar?.hora_inicio),
    hora_fin: formatearHora(turnoAEditar?.hora_fin),
    descripcion: turnoAEditar?.descripcion || '',
  }))
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => {
      // Al elegir un turno predefinido, autocompleta su rango horario manteniendo los campos editables
      if (name === 'nombre') {
        const horarioSugerido = HORARIOS_SUGERIDOS_TURNO[value]
        if (horarioSugerido) {
          return {
            ...prev,
            nombre: value,
            hora_inicio: horarioSugerido.hora_inicio,
            hora_fin: horarioSugerido.hora_fin,
          }
        }
      }
      return { ...prev, [name]: value }
    })
    setError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (guardando) return
    setError(null)

    const nombreLimpio = form.nombre.trim()
    const descripcionLimpia = form.descripcion.trim()

    if (!nombreLimpio) {
      setError('Debes seleccionar un turno.')
      return
    }

    if (nombreLimpio.length < 2 || nombreLimpio.length > 60) {
      setError('El nombre del turno debe tener entre 2 y 60 caracteres.')
      return
    }

    if (!form.hora_inicio || !form.hora_fin) {
      setError('Debes indicar tanto la hora de inicio como la hora de finalización.')
      return
    }

    if (form.hora_fin <= form.hora_inicio) {
      setError('La hora de finalización debe ser posterior a la hora de inicio.')
      return
    }

    if (descripcionLimpia.length > 200) {
      setError('La descripción no puede superar los 200 caracteres.')
      return
    }

    const payloadCompleto = {
      nombre: nombreLimpio,
      hora_inicio: form.hora_inicio,
      hora_fin: form.hora_fin,
      descripcion: descripcionLimpia || null,
    }

    setGuardando(true)
    try {
      if (esEdicion) {
        const cambios = {}
        if (payloadCompleto.nombre !== (turnoAEditar.nombre || '').trim()) {
          cambios.nombre = payloadCompleto.nombre
        }
        if (payloadCompleto.hora_inicio !== formatearHora(turnoAEditar.hora_inicio)) {
          cambios.hora_inicio = payloadCompleto.hora_inicio
        }
        if (payloadCompleto.hora_fin !== formatearHora(turnoAEditar.hora_fin)) {
          cambios.hora_fin = payloadCompleto.hora_fin
        }
        if ((payloadCompleto.descripcion || '') !== (turnoAEditar.descripcion || '')) {
          cambios.descripcion = payloadCompleto.descripcion
        }

        if (Object.keys(cambios).length === 0) {
          setError('Modifica al menos un campo antes de guardar los cambios.')
          setGuardando(false)
          return
        }

        await actualizarTurno(turnoAEditar.id, cambios)
      } else {
        await registrarTurno(payloadCompleto)
      }

      onGuardadoExitoso(
        esEdicion ? 'Turno actualizado correctamente' : 'Turno registrado correctamente',
      )
    } catch (err) {
      setError(obtenerMensajeTurno(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="programacion-modal-overlay" onClick={onCerrar}>
      <div
        className="programacion-modal turno-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="turno-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="programacion-modal__header">
          <div className="programacion-modal__header-info">
            <span className="programacion-modal-tag">Configuración de horarios</span>
            <h2 id="turno-modal-title">
              {esEdicion ? `Editar turno: ${turnoAEditar.nombre}` : 'Registrar turno'}
            </h2>
          </div>
          <button
            type="button"
            className="programacion-modal-close"
            onClick={onCerrar}
            disabled={guardando}
            aria-label="Cerrar modal de turno"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="programacion-alert-error" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="programacion-form">
          <div className="programacion-form-grid">
            <div className="programacion-form-group programacion-form-group--full">
              <label htmlFor="turno-nombre">
                Nombre del turno <span className="programacion-required">*</span>
              </label>
              <select
                id="turno-nombre"
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                required
                disabled={guardando}
              >
                <option value="">Selecciona un turno</option>
                {opcionesNombre.map((opcion) => (
                  <option key={opcion} value={opcion}>
                    {opcion}
                  </option>
                ))}
              </select>
            </div>

            <div className="programacion-form-group">
              <label htmlFor="turno-hora-inicio">
                Hora de inicio <span className="programacion-required">*</span>
              </label>
              <input
                type="time"
                id="turno-hora-inicio"
                name="hora_inicio"
                value={form.hora_inicio}
                onChange={handleChange}
                required
                disabled={guardando}
              />
            </div>

            <div className="programacion-form-group">
              <label htmlFor="turno-hora-fin">
                Hora de finalización <span className="programacion-required">*</span>
              </label>
              <input
                type="time"
                id="turno-hora-fin"
                name="hora_fin"
                value={form.hora_fin}
                onChange={handleChange}
                required
                disabled={guardando}
              />
            </div>

            <div className="programacion-form-group programacion-form-group--full">
              <label htmlFor="turno-descripcion">Descripción (opcional)</label>
              <textarea
                id="turno-descripcion"
                name="descripcion"
                value={form.descripcion}
                onChange={handleChange}
                maxLength={200}
                rows="3"
                disabled={guardando}
                placeholder="Detalles de jornada o cobertura horaria"
              />
            </div>
          </div>

          <div className="programacion-modal-footer">
            <button
              type="button"
              className="programacion-btn-cancelar"
              onClick={onCerrar}
              disabled={guardando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="programacion-btn-guardar"
              disabled={guardando}
            >
              {guardando
                ? 'Guardando…'
                : esEdicion
                  ? 'Guardar cambios'
                  : 'Registrar turno'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
