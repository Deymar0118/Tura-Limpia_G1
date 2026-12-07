import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { requiereRol, ROLES } from '../../../app/session'
import rutasLandscape from '../../../shared/assets/Mapa de rutas con camión ecológico.png'
import AdminTopbar from '../../dashboard/components/AdminTopbar'
import {
  actualizarRuta,
  cambiarEstadoRuta,
  listarBarriosActivos,
  listarRutas,
  obtenerMensajeRuta,
  obtenerRuta,
  registrarRuta,
  ESTADOS_RUTA,
  LIMITE_PAGINACION_RUTAS,
} from '../services/rutasService'
import RutaTable from '../components/RutaTable'
import RutaFilterBar from '../components/RutaFilterBar'
import RutaDetalleModal from '../components/RutaDetalleModal'
import RutaFormModal from '../components/RutaFormModal'
import BarriosRutaPage from './BarriosRutaPage'
import './RutasPage.css'

/* eslint-disable react-hooks/set-state-in-effect */
export default function RutasPage({
  initialRutas = null,
  cargandoInicial = false,
  onCrear,
  onActualizar,
  onCambiarEstado,
}) {
  const puedeGestionar = requiereRol([ROLES.ADMIN, ROLES.GERENTE])
  const [vistaActiva, setVistaActiva] = useState('rutas')
  const [rutas, setRutas] = useState(initialRutas || [])
  const [barriosDisponibles, setBarriosDisponibles] = useState([])
  const [totalServidor, setTotalServidor] = useState(initialRutas?.length || 0)
  const [cargando, setCargando] = useState(!initialRutas || cargandoInicial)
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [modal, setModal] = useState(null)
  const [procesandoId, setProcesandoId] = useState(null)
  const [error, setError] = useState(null)
  const [notificacion, setNotificacion] = useState(null)
  const limit = LIMITE_PAGINACION_RUTAS

  const cargarBarrios = useCallback(async () => {
    try {
      const activos = await listarBarriosActivos({ offset: 0, limit: LIMITE_PAGINACION_RUTAS })
      setBarriosDisponibles(activos)
    } catch {
      setBarriosDisponibles([])
    }
  }, [])

  const cargarRutas = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const [data] = await Promise.all([
        listarRutas({ offset: 0, limit: LIMITE_PAGINACION_RUTAS }),
        cargarBarrios(),
      ])
      setRutas(data.items)
      setTotalServidor(data.total)
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setCargando(false)
    }
  }, [cargarBarrios])

  useEffect(() => {
    if (!initialRutas) {
      cargarRutas()
    } else {
      cargarBarrios()
    }
  }, [cargarRutas, cargarBarrios, initialRutas])

  const volverARutas = () => {
    setVistaActiva('rutas')
    cargarBarrios()
  }

  const rutasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return rutas.filter((ruta) => {
      const coincideEstado = filtroEstado === 'todas' || ruta.estado === filtroEstado
      const coincideBusqueda =
        !termino ||
        [ruta.nombre, ruta.id, ruta.codigo, ruta.numero, ruta.descripcion, ruta.tipo_servicio]
          .filter(Boolean)
          .some((valor) => String(valor).toLowerCase().includes(termino))
      return coincideEstado && coincideBusqueda
    })
  }, [rutas, busqueda, filtroEstado])

  const cerrarModal = () => setModal(null)
  const mostrarNotificacion = (texto, tipo = 'exito') => {
    setNotificacion({ texto, tipo })
    window.setTimeout(() => setNotificacion(null), 4000)
  }

  const guardarRuta = async (datos) => {
    if (!puedeGestionar) return
    setError(null)
    try {
      const identificador = modal?.ruta?.id
      const respuesta = identificador
        ? await actualizarRuta(identificador, datos)
        : await registrarRuta(datos)
      if (onActualizar && identificador) await onActualizar(modal.ruta, datos)
      if (onCrear && !identificador) await onCrear(datos)
      setRutas((actuales) =>
        identificador
          ? actuales.map((ruta) => (ruta.id === identificador ? respuesta : ruta))
          : [...actuales, respuesta]
      )
      setTotalServidor((total) => (identificador ? total : total + 1))
      mostrarNotificacion(
        identificador ? 'Ruta actualizada correctamente' : 'Ruta registrada correctamente'
      )
      cerrarModal()
    } catch (err) {
      const mensaje = obtenerMensajeRuta(err)
      setError(mensaje)
      throw new Error(mensaje, { cause: err })
    }
  }

  const cambiarEstado = async (ruta) => {
    if (!puedeGestionar) return
    setProcesandoId(ruta.id)
    setError(null)
    const nuevoEstado =
      ruta.estado === ESTADOS_RUTA.ACTIVA
        ? ESTADOS_RUTA.SUSPENDIDA
        : ESTADOS_RUTA.ACTIVA
    try {
      const respuesta = await cambiarEstadoRuta(ruta.id, nuevoEstado)
      if (onCambiarEstado) await onCambiarEstado(ruta, nuevoEstado === ESTADOS_RUTA.ACTIVA)
      setRutas((actuales) =>
        actuales.map((item) => (item.id === ruta.id ? respuesta : item))
      )
      mostrarNotificacion(
        nuevoEstado === ESTADOS_RUTA.ACTIVA
          ? 'Ruta activada correctamente'
          : 'Ruta suspendida correctamente'
      )
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setProcesandoId(null)
    }
  }

  const consultarRuta = async (ruta) => {
    try {
      const detalle = await obtenerRuta(ruta.id)
      setModal({ tipo: 'detalle', ruta: detalle })
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    }
  }

  if (puedeGestionar && vistaActiva === 'barrios') {
    return <BarriosRutaPage onVolverARutas={volverARutas} />
  }

  return (
    <>
      {!puedeGestionar && <AdminTopbar />}
      <section className="tl-rutas-page">
      {notificacion && (
        <div
          className={`tl-rutas-alerta tl-rutas-alerta--${notificacion.tipo}`}
          role="status"
        >
          <span>{notificacion.texto}</span>
          <button
            type="button"
            onClick={() => setNotificacion(null)}
            aria-label="Cerrar notificación"
          >
            ×
          </button>
        </div>
      )}

      <header className="tl-rutas-header rutas-welcome-banner">
        <div className="rutas-welcome-text">
          <span className="tl-rutas-badge">Operación y territorio</span>
          <h1>Territorio y Rutas</h1>
          <p>
            {puedeGestionar
              ? 'Consulta y administra las rutas registradas en el sistema.'
              : 'Consulta las rutas de recolección y sus recorridos en Buenaventura.'}
          </p>

          <div className="tl-rutas-acciones">
            {puedeGestionar ? (
              <>
                <button
                  type="button"
                  className="tl-rutas-btn tl-rutas-btn--secondary"
                  onClick={() => setVistaActiva('barrios')}
                >
                  Gestionar barrios
                </button>
                <button
                  type="button"
                  className="tl-rutas-btn tl-rutas-btn--primary"
                  onClick={() => setModal({ tipo: 'formulario' })}
                >
                  + Registrar ruta
                </button>
              </>
            ) : (
              <Link
                to="/dashboard"
                className="tl-rutas-btn tl-rutas-btn--secondary"
                style={{ textDecoration: 'none' }}
              >
                Volver al inicio
              </Link>
            )}
          </div>
        </div>

        <img
          className="rutas-welcome-landscape"
          src={rutasLandscape}
          alt=""
          aria-hidden="true"
        />
      </header>

      {error && (
        <div className="tl-rutas-alerta tl-rutas-alerta--error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => {
              setError(null)
              cargarRutas()
            }}
            aria-label="Reintentar carga"
          >
            Reintentar
          </button>
        </div>
      )}

      <RutaFilterBar
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        filtroEstado={filtroEstado}
        onFiltroEstadoChange={setFiltroEstado}
        totalResultados={rutasFiltradas.length}
      />

      <RutaTable
        rutas={cargando ? null : rutasFiltradas}
        tieneRutas={rutas.length > 0}
        procesandoId={procesandoId}
        puedeGestionar={puedeGestionar}
        onConsultar={consultarRuta}
        onEditar={puedeGestionar ? (ruta) => setModal({ tipo: 'formulario', ruta }) : undefined}
        onCambiarEstado={puedeGestionar ? cambiarEstado : undefined}
      />

      <footer className="tl-rutas-footer">
        <span>
          {rutasFiltradas.length}{' '}
          {rutasFiltradas.length === 1 ? 'ruta encontrada' : 'rutas encontradas'}
          {totalServidor > limit ? ` de ${totalServidor}` : ''}
        </span>
      </footer>

      {modal?.tipo === 'detalle' && (
        <RutaDetalleModal
          ruta={modal.ruta}
          onCerrar={cerrarModal}
          onEditar={
            puedeGestionar
              ? () => setModal({ tipo: 'formulario', ruta: modal.ruta })
              : undefined
          }
        />
      )}

      {puedeGestionar && modal?.tipo === 'formulario' && (
        <RutaFormModal
          ruta={modal.ruta}
          barriosDisponibles={barriosDisponibles}
          onCerrar={cerrarModal}
          onGuardar={guardarRuta}
        />
      )}
    </section>
    </>
  )
}