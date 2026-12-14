
import { useCallback, useEffect, useState } from 'react'
import { requiereRol, ROLES } from '../../../app/session'

import {
  cambiarEstadoProgramacion,
  listarProgramaciones,
  listarRutasActivas,
  listarConductoresDisponibles,
  listarVehiculosDisponibles,
  obtenerMensajeProgramacion,
} from '../services/programacionesService'

import {
  obtenerRuta,
  obtenerMensajeRuta,
} from '../../rutas/services/rutasService'

import RutaDetalleModal from '../../rutas/components/RutaDetalleModal'
import ProgramacionFormModal from './ProgramacionFormModal'

import '../../rutas/pages/RutasPage.css'
import './ProgramacionesSection.css'

const DIAS_LABEL = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
  domingo: 'Dom',
}

const FILTROS_INICIALES = {
  fecha: '',
  estado: '',
  ruta_id: '',
  conductor_id: '',
  vehiculo_id: '',
}

function obtenerItems(respuesta) {
  if (Array.isArray(respuesta)) return respuesta
  return respuesta?.items || []
}

function formatearDias(dias = []) {
  if (!Array.isArray(dias) || dias.length === 0) {
    return 'No especificados'
  }

  return dias
    .map((dia) => DIAS_LABEL[String(dia).toLowerCase()] || dia)
    .join(', ')
}

function formatearHora(hora) {
  return hora ? String(hora).slice(0, 5) : '--:--'
}

function obtenerNombreConductor(conductor) {
  return (
    conductor.nombre_completo ||
    conductor.nombre ||
    [conductor.nombres, conductor.apellidos].filter(Boolean).join(' ') ||
    conductor.documento ||
    `Conductor ${conductor.id}`
  )
}

export default function ProgramacionesSection() {
  const puedeGestionar = requiereRol([ROLES.ADMIN, ROLES.GERENTE])

  const [items, setItems] = useState([])

  const [rutas, setRutas] = useState([])
  const [conductores, setConductores] = useState([])
  const [vehiculos, setVehiculos] = useState([])

  const [filtros, setFiltros] = useState(FILTROS_INICIALES)
  const [filtrosAplicados, setFiltrosAplicados] = useState(FILTROS_INICIALES)

  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)
  const [errorCatalogos, setErrorCatalogos] = useState(null)

  const [modal, setModal] = useState(false)
  const [editando, setEditando] = useState(null)

  const [rutaSeleccionada, setRutaSeleccionada] = useState(null)
  const [cargandoMapa, setCargandoMapa] = useState(null)

  const [notificacion, setNotificacion] = useState(null)

  // =========================================
  // CARGAR CATÁLOGOS DE LOS FILTROS
  // =========================================

  useEffect(() => {
    const controller = new AbortController()

    async function cargarCatalogos() {
      const resultados = await Promise.allSettled([
        listarRutasActivas({ signal: controller.signal }),
        listarConductoresDisponibles({ signal: controller.signal }),
        listarVehiculosDisponibles({ signal: controller.signal }),
      ])

      if (controller.signal.aborted) return

      const [resultadoRutas, resultadoConductores, resultadoVehiculos] =
        resultados

      if (resultadoRutas.status === 'fulfilled') {
        setRutas(obtenerItems(resultadoRutas.value))
      }

      if (resultadoConductores.status === 'fulfilled') {
        setConductores(obtenerItems(resultadoConductores.value))
      }

      if (resultadoVehiculos.status === 'fulfilled') {
        setVehiculos(obtenerItems(resultadoVehiculos.value))
      }

      if (resultados.some((resultado) => resultado.status === 'rejected')) {
        setErrorCatalogos(
          'No fue posible cargar todos los filtros. Verifica la conexión e inténtalo nuevamente.'
        )
      }
    }

    cargarCatalogos()

    return () => controller.abort()
  }, [])

  // =========================================
  // CARGAR PROGRAMACIONES
  // =========================================

  const construirParams = useCallback(() => {
    const params = {
      offset: 0,
      limit: 50,
    }

    Object.entries(filtrosAplicados).forEach(([clave, valor]) => {
      if (valor !== '') {
        params[clave] = valor
      }
    })

    return params
  }, [filtrosAplicados])

  const cargar = useCallback(async (signal) => {
    setCargando(true)
    setError(null)

    try {
      const data = await listarProgramaciones(
        construirParams(),
        { signal }
      )

      if (signal?.aborted) return

      setItems(data?.items || [])
    } catch (err) {
      if (signal?.aborted || err?.name === 'AbortError') return

      setError(obtenerMensajeProgramacion(err))
      setItems([])
    } finally {
      if (!signal?.aborted) {
        setCargando(false)
      }
    }
  }, [construirParams])

  useEffect(() => {
    const controller = new AbortController()

    listarProgramaciones(construirParams(), { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return
        setError(null)
        setItems(data?.items || [])
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === 'AbortError') return
        setError(obtenerMensajeProgramacion(err))
        setItems([])
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCargando(false)
        }
      })

    return () => controller.abort()
  }, [construirParams])

  // =========================================
  // FILTROS
  // =========================================

  const actualizarFiltro = (campo, valor) => {
    setFiltros((actuales) => ({
      ...actuales,
      [campo]: valor,
    }))
  }

  const aplicarFiltros = (e) => {
    e.preventDefault()
    setError(null)
    setCargando(true)
    setFiltrosAplicados({ ...filtros })
  }

  const limpiarFiltros = () => {
    setError(null)
    setCargando(true)
    setFiltros(FILTROS_INICIALES)
    setFiltrosAplicados(FILTROS_INICIALES)
  }

  // =========================================
  // REGISTRAR Y EDITAR
  // =========================================

  const abrirFormulario = (programacion = null) => {
    setEditando(programacion)
    setModal(true)
  }

  const cerrarFormulario = () => {
    setModal(false)
    setEditando(null)
  }

  const exito = (mensaje) => {
    setNotificacion(mensaje)
    cerrarFormulario()
    cargar()

    window.setTimeout(() => {
      setNotificacion(null)
    }, 4000)
  }

  // =========================================
  // CAMBIAR ESTADO
  // =========================================

  const cambiarEstado = async (programacion, estado) => {
    try {
      await cambiarEstadoProgramacion(programacion.id, estado)

      setNotificacion(
        `Programación ${estado} correctamente`
      )

      window.setTimeout(() => {
        setNotificacion(null)
      }, 4000)

      cargar()
    } catch (err) {
      setError(obtenerMensajeProgramacion(err))
    }
  }

  // =========================================
  // CONSULTAR MAPA DE LA RUTA
  // =========================================

  const verMapa = async (programacion) => {
    if (!programacion.ruta_id) {
      setError('Esta programación no tiene una ruta asociada.')
      return
    }

    setCargandoMapa(programacion.id)
    setError(null)

    try {
      const ruta = await obtenerRuta(programacion.ruta_id)
      setRutaSeleccionada(ruta)
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setCargandoMapa(null)
    }
  }

  // =========================================
  // INTERFAZ
  // =========================================

  return (
    <section className="programaciones-section">

      {/* ENCABEZADO */}
      <div className="programaciones-section__heading">
        <div>
          <span className="programacion-eyebrow">
            Operación diaria
          </span>

          <h2>Programación de rutas</h2>

          <p>
            Consulta y registra las asignaciones de rutas,
            recursos y turnos.
          </p>
        </div>

        {puedeGestionar && (
          <button
            type="button"
            className="programacion-button programacion-button--primary"
            onClick={() => abrirFormulario()}
          >
            ＋ Registrar programación
          </button>
        )}
      </div>

      {/* NOTIFICACIONES */}
      {notificacion && (
        <div
          className="programacion-alert programacion-alert--success"
          role="status"
        >
          ✓ {notificacion}
        </div>
      )}

      {errorCatalogos && (
        <div
          className="programacion-alert programacion-alert--error"
          role="alert"
        >
          ⚠️ {errorCatalogos}
        </div>
      )}

      {error && (
        <div
          className="programacion-alert programacion-alert--error"
          role="alert"
        >
          ⚠️ {error}

          <button
            type="button"
            onClick={() => cargar()}
          >
            Reintentar
          </button>
        </div>
      )}

      {/* FILTROS */}
      <form
        className="programaciones-filtros"
        onSubmit={aplicarFiltros}
      >
        <div className="programaciones-filtros__heading">
          <div>
            <h3>
              <span>⌕</span>
              Filtrar programaciones
            </h3>

            <p>
              Encuentra programaciones por fecha, ruta,
              conductor, vehículo o estado.
            </p>
          </div>
        </div>

        <div className="programaciones-filtros__grid">

          <label>
            Fecha
            <input
              type="date"
              value={filtros.fecha}
              onChange={(e) =>
                actualizarFiltro('fecha', e.target.value)
              }
            />
          </label>

          <label>
            Ruta
            <select
              value={filtros.ruta_id}
              onChange={(e) =>
                actualizarFiltro('ruta_id', e.target.value)
              }
            >
              <option value="">Todas las rutas</option>

              {rutas.map((ruta) => (
                <option key={ruta.id} value={ruta.id}>
                  {ruta.codigo || ruta.codigo_ruta || ''}
                  {(ruta.codigo || ruta.codigo_ruta) ? ' - ' : ''}
                  {ruta.nombre || ruta.nombre_ruta || `Ruta ${ruta.id}`}
                </option>
              ))}
            </select>
          </label>

          <label>
            Conductor
            <select
              value={filtros.conductor_id}
              onChange={(e) =>
                actualizarFiltro('conductor_id', e.target.value)
              }
            >
              <option value="">Todos los conductores</option>

              {conductores.map((conductor) => (
                <option key={conductor.id} value={conductor.id}>
                  {obtenerNombreConductor(conductor)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Vehículo
            <select
              value={filtros.vehiculo_id}
              onChange={(e) =>
                actualizarFiltro('vehiculo_id', e.target.value)
              }
            >
              <option value="">Todos los vehículos</option>

              {vehiculos.map((vehiculo) => {
                const vehiculoId = vehiculo.id_vehiculo || vehiculo.id
                return (
                  <option key={vehiculoId} value={vehiculoId}>
                    {vehiculo.placa || vehiculo.placa_vehiculo || `Vehículo ${vehiculoId}`}
                  </option>
                )
              })}
            </select>
          </label>

          <label>
            Estado
            <select
              value={filtros.estado}
              onChange={(e) =>
                actualizarFiltro('estado', e.target.value)
              }
            >
              <option value="">Todos los estados</option>
              <option value="activa">Activa</option>
              <option value="cancelada">Cancelada</option>
              <option value="desactivada">Desactivada</option>
            </select>
          </label>

        </div>

        <div className="programaciones-filtros__actions">
          <button
            type="button"
            className="programaciones-filter-clear"
            onClick={limpiarFiltros}
          >
            Limpiar filtros
          </button>

          <button
            type="submit"
            className="programacion-button programacion-button--primary"
            disabled={cargando}
          >
            Aplicar filtros
          </button>
        </div>
      </form>

      {/* RESUMEN */}
      <div className="programaciones-summary">
        <strong>{items.length}</strong>

        <span>
          {items.length === 1
            ? 'programación encontrada'
            : 'programaciones encontradas'}
        </span>
      </div>

      {/* TABLA */}
      <div className="programaciones-table-wrap">
        <table className="programaciones-table">

          <thead>
            <tr>
              <th>Programación</th>
              <th>Ruta</th>
              <th>Fecha</th>
              <th>Días</th>
              <th>Turno</th>
              <th>Horario</th>
              <th>Vehículo</th>
              <th>Conductor</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="10">
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">▦</span>
                    <strong>Cargando programaciones...</strong>
                  </div>
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan="10">
                  <div className="programacion-empty">
                    <span className="programacion-empty__icon">▦</span>

                    <strong>
                      No se encontraron programaciones
                    </strong>

                    <span>
                      Cambia los filtros o registra una nueva programación.
                    </span>

                    {puedeGestionar && (
                      <button
                        type="button"
                        className="programacion-button programacion-button--primary"
                        onClick={() => abrirFormulario()}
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
                    <strong className="programaciones-cell-title">
                      {item.nombre || 'Sin nombre'}
                    </strong>
                  </td>

                  <td>
                    <strong>{item.codigo_ruta || '--'}</strong>
                    <small>{item.nombre_ruta || 'Sin ruta'}</small>
                  </td>

                  <td>
                    {item.fecha || '--'}
                  </td>

                  <td>
                    <span className="programaciones-days">
                      {formatearDias(item.dias)}
                    </span>
                  </td>

                  <td>
                    {item.nombre_turno || '--'}
                  </td>

                  <td>
                    <span className="programaciones-time">
                      {formatearHora(item.hora_inicio)}
                      {' — '}
                      {formatearHora(item.hora_fin)}
                    </span>
                  </td>

                  <td>
                    <strong>{item.placa_vehiculo || '--'}</strong>
                  </td>

                  <td>
                    {item.nombre_conductor || '--'}
                  </td>

                  <td>
                    <span
                      className={`programacion-status programacion-status--${item.estado}`}
                    >
                      {item.estado || 'Sin estado'}
                    </span>
                  </td>

                  {/* ACCIONES */}
                  <td>
                    <div className="programaciones-actions">

                      <button
                        type="button"
                        className="programaciones-action-button programaciones-action-button--mapa"
                        onClick={() => verMapa(item)}
                        disabled={!item.ruta_id || cargandoMapa === item.id}
                        title="Consultar recorrido de la ruta"
                      >
                        {cargandoMapa === item.id
                          ? 'Cargando...'
                          : '⌖ Ver mapa'}
                      </button>

                      {puedeGestionar && (
                        <>
                          <button
                            type="button"
                            className="programaciones-action-button programaciones-action-button--editar"
                            onClick={() => abrirFormulario(item)}
                          >
                            Editar
                          </button>


                      {item.estado === 'activa' ? (
                        <>
                          <button
                            type="button"
                            className="programaciones-action-button programaciones-action-button--cancelar"
                            onClick={() => cambiarEstado(item, 'cancelada')}
                          >
                            Cancelar
                          </button>

                          <button
                            type="button"
                            className="programaciones-action-button programaciones-action-button--desactivar"
                            onClick={() => cambiarEstado(item, 'desactivada')}
                          >
                            Desactivar
                          </button>
                        </>
                      ) : item.estado === 'desactivada' ? (
                        <button
                          type="button"
                          className="programaciones-action-button programaciones-action-button--activar"
                          onClick={() => cambiarEstado(item, 'activa')}
                        >
                          Activar
                        </button>
                      ) : null}

                        </>
                      )}

                    </div>
                  </td>

                </tr>
              ))
            )}
          </tbody>

        </table>
      </div>

      {/* MODAL DE REGISTRO Y EDICIÓN */}
      {puedeGestionar && modal && (
        <ProgramacionFormModal
          abierto={modal}
          programacionAEditar={editando}
          onCerrar={cerrarFormulario}
          onGuardadoExitoso={exito}
        />
      )}

      {/* MODAL DE MAPA EN SOLO LECTURA */}
      {rutaSeleccionada && (
        <RutaDetalleModal
          ruta={rutaSeleccionada}
          onCerrar={() => setRutaSeleccionada(null)}
        />
      )}

    </section>
  )
}
