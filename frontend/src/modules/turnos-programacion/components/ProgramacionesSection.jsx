import { useCallback, useEffect, useState } from 'react'
import { requiereRol, ROLES } from '../../../app/session'
import {
  cambiarEstadoProgramacion,
  listarProgramaciones,
  obtenerMensajeProgramacion,
} from '../services/programacionesService'
import ProgramacionFormModal from './ProgramacionFormModal'

const DIAS_LABEL = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
  domingo: 'Dom',
}

function formatearDias(dias = []) {
  return dias.map((dia) => DIAS_LABEL[dia] || dia).join(', ')
}

export default function ProgramacionesSection() {
  const puedeGestionar = requiereRol([ROLES.ADMIN, ROLES.GERENTE])
  const [items, setItems] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState(null)
  const [notificacion, setNotificacion] = useState(null)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const data = await listarProgramaciones({ offset: 0, limit: 50 })
      setItems(data?.items || [])
    } catch (err) {
      setError(obtenerMensajeProgramacion(err))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    listarProgramaciones(
      { offset: 0, limit: 50 },
      { signal: controller.signal },
    )
      .then((data) => setItems(data?.items || []))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(obtenerMensajeProgramacion(err))
        }
      })
      .finally(() => setCargando(false))

    return () => controller.abort()
  }, [])

  const exito = (mensaje) => {
    setNotificacion(mensaje)
    setModal(false)
    setEditando(null)
    cargar()
    setTimeout(() => setNotificacion(null), 4000)
  }

  const cambiarEstado = async (programacion, estado) => {
    try {
      await cambiarEstadoProgramacion(programacion.id, estado)
      exito(`Programación ${estado} correctamente`)
    } catch (err) {
      setError(obtenerMensajeProgramacion(err))
    }
  }

  return (
    <section className="programaciones-section">
      <div className="programaciones-section__heading">
        <div>
          <span className="programacion-eyebrow">Operación diaria</span>
          <h2>Programación de rutas</h2>
          <p>
            Consulta y registra las asignaciones de rutas, recursos y turnos.
          </p>
        </div>
        {puedeGestionar && (
          <button
            type="button"
            className="programacion-button programacion-button--primary"
            onClick={() => setModal(true)}
          >
            ＋ Registrar programación
          </button>
        )}
      </div>

      {notificacion && (
        <div className="programacion-alert programacion-alert--success" role="status">
          ✓ {notificacion}
        </div>
      )}
      {error && (
        <div className="programacion-alert programacion-alert--error" role="alert">
          ⚠️ {error}
          <button type="button" onClick={cargar}>Reintentar</button>
        </div>
      )}

      <div className="programaciones-table-wrap">
        <table className="programaciones-table">
          <thead>
            <tr>
              <th>Programación</th>
              <th>Ruta</th>
              <th>Fecha y días</th>
              <th>Turno</th>
              <th>Vehículo</th>
              <th>Conductor</th>
              <th>Estado y acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7">
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">▦</span>
                    <strong>Cargando programaciones…</strong>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan="7">
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">▦</span>
                    <strong>Aún no hay programaciones registradas</strong>
                    <span>
                      Organiza las próximas jornadas de recolección asignando rutas,
                      vehículos, conductores y turnos.
                    </span>
                    {puedeGestionar && (
                      <button
                        type="button"
                        className="programacion-button programacion-button--primary"
                        onClick={() => setModal(true)}
                      >
                        Registrar programación
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.nombre}</strong>
                    </td>
                    <td>
                      <strong>{item.codigo_ruta}</strong>
                      <br />
                      {item.nombre_ruta}
                    </td>
                    <td>
                      {item.fecha}
                      <br />
                      <small>{formatearDias(item.dias)}</small>
                    </td>
                    <td>
                      {item.nombre_turno}
                      <br />
                      <small>
                        {String(item.hora_inicio).slice(0, 5)} —{' '}
                        {String(item.hora_fin).slice(0, 5)}
                      </small>
                    </td>
                    <td>
                      <strong>{item.placa_vehiculo}</strong>
                    </td>
                    <td>{item.nombre_conductor}</td>
                    <td>
                      <span
                        className={`programacion-status programacion-status--${item.estado}`}
                      >
                        {item.estado}
                      </span>
                      {puedeGestionar && (
                        <div className="programacion-row-actions">
                          <button
                            type="button"
                            onClick={() => {
                              setEditando(item)
                              setModal(true)
                            }}
                          >
                            Editar
                          </button>
                          {item.estado === 'activa' && (
                            <>
                              <button
                                type="button"
                                onClick={() => cambiarEstado(item, 'cancelada')}
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                onClick={() => cambiarEstado(item, 'desactivada')}
                              >
                                Desactivar
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>

      {puedeGestionar && modal && (
        <ProgramacionFormModal
          abierto={modal}
          programacionAEditar={editando}
          onCerrar={() => {
            setModal(false)
            setEditando(null)
          }}
          onGuardadoExitoso={exito}
        />
      )}
    </section>
  )
}
