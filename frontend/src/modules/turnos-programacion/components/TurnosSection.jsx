import { useCallback, useEffect, useMemo, useState } from 'react'
import { requiereRol, ROLES } from '../../../app/session'
import {
  cambiarEstadoTurno,
  formatearHora,
  listarTurnos,
  obtenerMensajeTurno,
} from '../services/turnosService'
import TurnoFormModal from './TurnoFormModal'

/**
 * Sección CRUD para gestionar los turnos operativos (hora de inicio, fin y estado).
 */
export default function TurnosSection({ onTurnosActualizados }) {
  const puedeGestionarTurnos = requiereRol([
    ROLES.ADMIN,
    ROLES.GERENTE,
    ROLES.PLANIFICADOR,
  ])

  const [turnos, setTurnos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [filtroEstado, setFiltroEstado] = useState('todos')
  const [error, setError] = useState(null)
  const [notificacion, setNotificacion] = useState(null)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [turnoAEditar, setTurnoAEditar] = useState(null)
  const [procesandoId, setProcesandoId] = useState(null)

  const mostrarNotificacion = (mensaje) => {
    setNotificacion(mensaje)
    window.setTimeout(() => setNotificacion(null), 4000)
  }

  const cargarTurnos = useCallback(async (signal) => {
    try {
      const data = await listarTurnos({ offset: 0, limit: 100 }, { signal })
      setError(null)
      setTurnos(data?.items || [])
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(obtenerMensajeTurno(err))
      }
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    listarTurnos({ offset: 0, limit: 100 }, { signal: controller.signal })
      .then((data) => {
        setError(null)
        setTurnos(data?.items || [])
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(obtenerMensajeTurno(err))
        }
      })
      .finally(() => {
        setCargando(false)
      })
    return () => controller.abort()
  }, [])

  const recargar = () => {
    setError(null)
    setCargando(true)
    cargarTurnos()
  }

  const turnosFiltrados = useMemo(() => {
    if (filtroEstado === 'activos') return turnos.filter((t) => t.is_active)
    if (filtroEstado === 'inactivos') return turnos.filter((t) => !t.is_active)
    return turnos
  }, [turnos, filtroEstado])

  const handleGuardado = (mensaje) => {
    setModalAbierto(false)
    setTurnoAEditar(null)
    mostrarNotificacion(mensaje)
    recargar()
    onTurnosActualizados?.()
  }

  const handleToggleEstado = async (turno) => {
    const nuevoEstado = !turno.is_active
    setProcesandoId(turno.id)
    setError(null)
    try {
      const actualizado = await cambiarEstadoTurno(turno.id, nuevoEstado)
      setTurnos((prev) =>
        prev.map((item) => (item.id === turno.id ? actualizado : item)),
      )
      mostrarNotificacion(
        `Turno "${turno.nombre}" ${nuevoEstado ? 'activado' : 'desactivado'} correctamente`,
      )
      onTurnosActualizados?.()
    } catch (err) {
      setError(obtenerMensajeTurno(err))
    } finally {
      setProcesandoId(null)
    }
  }

  return (
    <section className="turnos-section" aria-labelledby="turnos-section-title">
      <div className="programaciones-section__heading">
        <div>
          <span className="programacion-eyebrow">Jornadas operativas</span>
          <h2 id="turnos-section-title">Gestión de turnos</h2>
          <p>
            Define los horarios de inicio y finalización disponibles para las programaciones de ruta.
          </p>
        </div>

        <div className="turnos-section__actions">
          <div className="turnos-filter-wrap">
            <label htmlFor="filtro-estado-turno" className="turnos-filter-label">
              Estado:
            </label>
            <select
              id="filtro-estado-turno"
              className="turnos-filter-select"
              value={filtroEstado}
              onChange={(event) => setFiltroEstado(event.target.value)}
            >
              <option value="todos">Todos ({turnos.length})</option>
              <option value="activos">
                Activos ({turnos.filter((t) => t.is_active).length})
              </option>
              <option value="inactivos">
                Inactivos ({turnos.filter((t) => !t.is_active).length})
              </option>
            </select>
          </div>

          {puedeGestionarTurnos && (
            <button
              type="button"
              className="programacion-button programacion-button--primary"
              onClick={() => {
                setTurnoAEditar(null)
                setModalAbierto(true)
              }}
            >
              ＋ Registrar turno
            </button>
          )}
        </div>
      </div>

      {notificacion && (
        <div className="programacion-alert programacion-alert--success" role="status">
          ✓ {notificacion}
        </div>
      )}

      {error && (
        <div className="programacion-alert programacion-alert--error" role="alert">
          ⚠️ {error}
          <button type="button" onClick={recargar}>
            Reintentar
          </button>
        </div>
      )}

      <div className="programaciones-table-wrap">
        <table className="programaciones-table turnos-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Hora inicio</th>
              <th>Hora fin</th>
              <th>Descripción</th>
              <th>Estado</th>
              {puedeGestionarTurnos && <th>Acciones</th>}
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan={puedeGestionarTurnos ? 6 : 5}>
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">⏱</span>
                    <strong>Cargando turnos…</strong>
                  </div>
                </td>
              </tr>
            ) : turnosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={puedeGestionarTurnos ? 6 : 5}>
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">⏱</span>
                    <strong>
                      {turnos.length === 0
                        ? 'Aún no hay turnos registrados'
                        : 'No hay turnos que coincidan con el filtro'}
                    </strong>
                    <span>
                      Crea un turno con hora de inicio y finalización para habilitarlo en las programaciones.
                    </span>
                    {puedeGestionarTurnos && turnos.length === 0 && (
                      <button
                        type="button"
                        className="programacion-button programacion-button--primary"
                        onClick={() => {
                          setTurnoAEditar(null)
                          setModalAbierto(true)
                        }}
                      >
                        Registrar primer turno
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              turnosFiltrados.map((turno) => {
                const ocupado = procesandoId === turno.id
                return (
                  <tr
                    key={turno.id}
                    className={!turno.is_active ? 'turnos-row--inactivo' : ''}
                  >
                    <td>
                      <strong>{turno.nombre}</strong>
                    </td>
                    <td>{formatearHora(turno.hora_inicio)}</td>
                    <td>{formatearHora(turno.hora_fin)}</td>
                    <td>{turno.descripcion || 'Sin descripción'}</td>
                    <td>
                      <span
                        className={`programacion-status ${
                          turno.is_active
                            ? 'programacion-status--activa'
                            : 'programacion-status--desactivada'
                        }`}
                      >
                        {turno.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    {puedeGestionarTurnos && (
                      <td>
                        <div className="programacion-row-actions">
                          <button
                            type="button"
                            onClick={() => {
                              setTurnoAEditar(turno)
                              setModalAbierto(true)
                            }}
                            disabled={ocupado}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className={
                              turno.is_active
                                ? 'turno-btn-estado--desactivar'
                                : 'turno-btn-estado--activar'
                            }
                            onClick={() => handleToggleEstado(turno)}
                            disabled={ocupado}
                          >
                            {ocupado
                              ? 'Procesando…'
                              : turno.is_active
                                ? 'Desactivar'
                                : 'Activar'}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {puedeGestionarTurnos && modalAbierto && (
        <TurnoFormModal
          turnoAEditar={turnoAEditar}
          onCerrar={() => {
            setModalAbierto(false)
            setTurnoAEditar(null)
          }}
          onGuardadoExitoso={handleGuardado}
        />
      )}
    </section>
  )
}
