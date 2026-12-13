import { useEffect, useState } from 'react'
import {
  actualizarProgramacion,
  listarConductoresDisponibles,
  listarRutasActivas,
  listarTurnosActivos,
  listarVehiculosDisponibles,
  obtenerMensajeProgramacion,
  registrarProgramacion,
} from '../services/programacionesService'

const DIAS = [
  ['lunes', 'Lunes'],
  ['martes', 'Martes'],
  ['miercoles', 'Miércoles'],
  ['jueves', 'Jueves'],
  ['viernes', 'Viernes'],
  ['sabado', 'Sábado'],
  ['domingo', 'Domingo'],
]

const initialForm = {
  nombre: '',
  ruta_id: '',
  vehiculo_id: '',
  conductor_id: '',
  turno_id: '',
  fecha: '',
  dias: [],
  observaciones: '',
}

function hora(valor) {
  return valor ? String(valor).slice(0, 5) : ''
}

export default function ProgramacionFormModal({
  abierto,
  programacionAEditar = null,
  onCerrar,
  onGuardadoExitoso,
}) {
  const esEdicion = Boolean(programacionAEditar)
  const [form, setForm] = useState(() =>
    programacionAEditar
      ? {
          nombre: programacionAEditar.nombre || '',
          ruta_id: programacionAEditar.ruta_id || '',
          vehiculo_id: programacionAEditar.vehiculo_id || '',
          conductor_id: programacionAEditar.conductor_id || '',
          turno_id: programacionAEditar.turno_id || '',
          fecha: programacionAEditar.fecha || '',
          dias: programacionAEditar.dias || [],
          observaciones: programacionAEditar.observaciones || '',
        }
      : initialForm,
  )
  const [opciones, setOpciones] = useState({
    rutas: [],
    vehiculos: [],
    conductores: [],
    turnos: [],
  })
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!abierto) return

    const controller = new AbortController()
    Promise.all([
      listarRutasActivas({ signal: controller.signal }),
      listarVehiculosDisponibles({ signal: controller.signal }),
      listarConductoresDisponibles({ signal: controller.signal }),
      listarTurnosActivos({ signal: controller.signal }),
    ])
      .then(([rutas, vehiculos, conductores, turnos]) => {
        setOpciones({
          rutas: (rutas?.items || []).filter(
            (item) =>
              item.estado === 'activa' &&
              Array.isArray(item.puntos) &&
              item.puntos.length > 0,
          ),
          vehiculos: (vehiculos?.items || []).filter(
            (item) =>
              item.is_active && item.estado_operativo === 'operativo',
          ),
          conductores: (conductores?.items || []).filter(
            (item) => item.is_active,
          ),
          turnos: turnos?.items || [],
        })
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(obtenerMensajeProgramacion(err))
        }
      })
      .finally(() => setCargando(false))

    return () => controller.abort()
  }, [abierto])

  if (!abierto) return null

  const sinTurnos = !cargando && opciones.turnos.length === 0
  const turnoActualInactivo =
    !cargando &&
    Boolean(programacionAEditar?.turno_id) &&
    !opciones.turnos.some((item) => String(item.id) === String(programacionAEditar.turno_id))
  const setCampo = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setError(null)
  }
  const alternarDia = (dia) => {
    setForm((prev) => ({
      ...prev,
      dias: prev.dias.includes(dia)
        ? prev.dias.filter((item) => item !== dia)
        : [...prev.dias, dia],
    }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError(null)

    if (!form.nombre.trim()) {
      setError('El nombre de la programación es obligatorio.')
      return
    }
    if (form.nombre.trim().length > 120) {
      setError('El nombre no puede superar los 120 caracteres.')
      return
    }
    if (
      !form.ruta_id ||
      !form.vehiculo_id ||
      !form.conductor_id ||
      !form.turno_id ||
      !form.fecha ||
      !form.dias.length
    ) {
      setError(
        'Completa todos los campos obligatorios y selecciona al menos un día.',
      )
      return
    }
    if (sinTurnos) {
      setError(
        'No hay turnos activos disponibles para registrar una programación.',
      )
      return
    }

    setGuardando(true)
    try {
      const payload = {
        ...form,
        nombre: form.nombre.trim(),
        observaciones: form.observaciones.trim() || null,
      }
      if (esEdicion) {
        await actualizarProgramacion(programacionAEditar.id, payload)
      } else {
        await registrarProgramacion(payload)
      }
      onGuardadoExitoso(
        esEdicion
          ? 'Programación actualizada con éxito'
          : 'Programación registrada con éxito',
      )
      onCerrar()
    } catch (err) {
      setError(obtenerMensajeProgramacion(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="programacion-modal-overlay" onClick={onCerrar}>
      <div
        className="programacion-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="programacion-modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="programacion-modal__header">
          <div className="programacion-modal__header-info">
            <span className="programacion-modal-tag">
              Programación de rutas
            </span>
            <h2 id="programacion-modal-title">
              {esEdicion ? 'Editar programación' : 'Registrar programación'}
            </h2>
          </div>
          <button
            type="button"
            className="programacion-modal-close"
            onClick={onCerrar}
            aria-label="Cerrar modal"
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

        {cargando ? (
          <p className="programacion-loading">
            Cargando rutas, vehículos, conductores y turnos activos…
          </p>
        ) : (
          <form onSubmit={submit} className="programacion-form">
            <div className="programacion-form-grid">
              <div className="programacion-form-group">
                <label htmlFor="programacion-nombre">
                  Nombre <span className="programacion-required">*</span>
                </label>
                <input
                  type="text"
                  id="programacion-nombre"
                  name="nombre"
                  value={form.nombre}
                  onChange={setCampo}
                  maxLength={120}
                  required
                  aria-required="true"
                  placeholder="Ej. Recolección sector norte"
                />
              </div>

              <div className="programacion-form-group">
                <label htmlFor="programacion-ruta">
                  Ruta <span className="programacion-required">*</span>
                </label>
                <select
                  id="programacion-ruta"
                  name="ruta_id"
                  value={form.ruta_id}
                  onChange={setCampo}
                >
                  <option value="">Selecciona una ruta activa</option>
                  {opciones.rutas.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.codigo || item.numero} — {item.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="programacion-form-group">
                <label htmlFor="programacion-vehiculo">
                  Vehículo <span className="programacion-required">*</span>
                </label>
                <select
                  id="programacion-vehiculo"
                  name="vehiculo_id"
                  value={form.vehiculo_id}
                  onChange={setCampo}
                >
                  <option value="">Selecciona un vehículo operativo</option>
                  {opciones.vehiculos.map((item) => (
                    <option key={item.id_vehiculo} value={item.id_vehiculo}>
                      {item.num_interno} — {item.placa}
                    </option>
                  ))}
                </select>
              </div>

              <div className="programacion-form-group">
                <label htmlFor="programacion-conductor">
                  Conductor <span className="programacion-required">*</span>
                </label>
                <select
                  id="programacion-conductor"
                  name="conductor_id"
                  value={form.conductor_id}
                  onChange={setCampo}
                >
                  <option value="">Selecciona un conductor habilitado</option>
                  {opciones.conductores.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre} — {item.numero_licencia}
                    </option>
                  ))}
                </select>
              </div>

              <div className="programacion-form-group">
                <label htmlFor="programacion-turno">
                  Turno <span className="programacion-required">*</span>
                </label>
                <select
                  id="programacion-turno"
                  name="turno_id"
                  value={form.turno_id}
                  onChange={setCampo}
                  disabled={sinTurnos}
                >
                  <option value="">Selecciona un turno activo</option>
                  {turnoActualInactivo && (
                    <option value={programacionAEditar.turno_id}>
                      {programacionAEditar.nombre_turno || 'Turno asignado'} (
                      {hora(programacionAEditar.hora_inicio)} - {hora(programacionAEditar.hora_fin)}) —
                      Inactivo
                    </option>
                  )}
                  {opciones.turnos.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nombre} ({hora(item.hora_inicio)} - {hora(item.hora_fin)})
                    </option>
                  ))}
                </select>
                {sinTurnos && (
                  <small className="programacion-field-hint">
                    No hay turnos activos. Registra o activa un turno en la sección Gestión de turnos.
                  </small>
                )}
                {!sinTurnos &&
                  turnoActualInactivo &&
                  String(form.turno_id) === String(programacionAEditar.turno_id) && (
                    <small className="programacion-field-hint programacion-field-hint--alerta">
                      El turno asignado está inactivo. Puedes mantenerlo o elegir otro turno activo.
                    </small>
                  )}
              </div>

              <div className="programacion-form-group">
                <label htmlFor="programacion-fecha">
                  Fecha <span className="programacion-required">*</span>
                </label>
                <input
                  type="date"
                  id="programacion-fecha"
                  name="fecha"
                  value={form.fecha}
                  onChange={setCampo}
                />
              </div>

              <fieldset className="programacion-form-group programacion-form-group--days">
                <legend>
                  Días de operación <span className="programacion-required">*</span>
                </legend>
                <div className="programacion-days">
                  {DIAS.map(([value, label]) => (
                    <label key={value}>
                      <input
                        type="checkbox"
                        checked={form.dias.includes(value)}
                        onChange={() => alternarDia(value)}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="programacion-form-group programacion-form-group--full">
                <label htmlFor="programacion-observaciones">
                  Observaciones (opcional)
                </label>
                <textarea
                  id="programacion-observaciones"
                  name="observaciones"
                  value={form.observaciones}
                  onChange={setCampo}
                  maxLength={300}
                  rows="3"
                  placeholder="Información adicional para la operación"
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
                disabled={guardando || cargando || sinTurnos}
              >
                {guardando
                  ? 'Guardando…'
                  : esEdicion
                    ? 'Guardar cambios'
                    : 'Registrar programación'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
