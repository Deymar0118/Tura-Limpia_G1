import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  actualizarRuta,
  cambiarEstadoRuta,
  listarRutas,
  obtenerMensajeRuta,
  obtenerRuta,
  registrarRuta,
  ESTADOS_RUTA,
} from '../services/rutasService'
import RutaTable from '../components/RutaTable'
import RutaFilterBar from '../components/RutaFilterBar'
import RutaDetalleModal from '../components/RutaDetalleModal'
import RutaFormModal from '../components/RutaFormModal'
import './RutasPage.css'

/* eslint-disable react-hooks/set-state-in-effect */
/**
 * Estructura visual inicial del mÃ³dulo de rutas.
 * La fuente de datos y las operaciones se conectarÃ¡n en una etapa posterior.
 */
export default function RutasPage({
  initialRutas = null,
  cargandoInicial = false,
  onCrear,
  onActualizar,
  onCambiarEstado,
}) {
  const [rutas, setRutas] = useState(initialRutas || [])
  const [totalServidor, setTotalServidor] = useState(initialRutas?.length || 0)
  const [cargando, setCargando] = useState(!initialRutas || cargandoInicial)
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('todas')
  const [modal, setModal] = useState(null)
  const [procesandoId, setProcesandoId] = useState(null)
  const [error, setError] = useState(null)
  const [notificacion, setNotificacion] = useState(null)
  const limit = 50

  const cargarRutas = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const data = await listarRutas({ offset: 0, limit })
      setRutas(data.items)
      setTotalServidor(data.total)
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    if (!initialRutas) {
      // La carga inicial sincroniza el estado de la página con el recurso remoto.
      cargarRutas()
    }
  }, [cargarRutas, initialRutas])

  const rutasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return rutas.filter((ruta) => {
      const coincideEstado = filtroEstado === 'todas' || ruta.estado === filtroEstado
      const coincideBusqueda = !termino || [ruta.nombre, ruta.id, ruta.codigo, ruta.numero, ruta.descripcion, ruta.tipo_servicio]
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
    setError(null)
    try {
      const identificador = modal?.ruta?.id
      const respuesta = identificador ? await actualizarRuta(identificador, datos) : await registrarRuta(datos)
      if (onActualizar && identificador) await onActualizar(modal.ruta, datos)
      if (onCrear && !identificador) await onCrear(datos)
      setRutas((actuales) => identificador ? actuales.map((ruta) => (ruta.id === identificador ? respuesta : ruta)) : [...actuales, respuesta])
      setTotalServidor((total) => identificador ? total : total + 1)
      mostrarNotificacion(identificador ? 'Ruta actualizada correctamente' : 'Ruta registrada correctamente')
      cerrarModal()
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    }
  }

  const cambiarEstado = async (ruta) => {
    setProcesandoId(ruta.id)
    setError(null)
    const nuevoEstado = ruta.estado === ESTADOS_RUTA.ACTIVA ? ESTADOS_RUTA.SUSPENDIDA : ESTADOS_RUTA.ACTIVA
    try {
      const respuesta = await cambiarEstadoRuta(ruta.id, nuevoEstado)
      if (onCambiarEstado) await onCambiarEstado(ruta, nuevoEstado === ESTADOS_RUTA.ACTIVA)
      setRutas((actuales) => actuales.map((item) => (item.id === ruta.id ? respuesta : item)))
      mostrarNotificacion(nuevoEstado === ESTADOS_RUTA.ACTIVA ? 'Ruta activada correctamente' : 'Ruta suspendida correctamente')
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

  return (
    <section className="tl-rutas-page">
      {notificacion && <div className={`tl-rutas-alerta tl-rutas-alerta--${notificacion.tipo}`} role="status"><span>{notificacion.texto}</span><button type="button" onClick={() => setNotificacion(null)} aria-label="Cerrar notificación">×</button></div>}
      <header className="tl-rutas-header"><div><span className="tl-rutas-badge">Operación y territorio</span><h1>Territorio y Rutas</h1><p>Consulta y administra las rutas registradas en el sistema.</p></div><button type="button" className="tl-rutas-btn tl-rutas-btn--primary" onClick={() => setModal({ tipo: 'formulario' })}>+ Registrar ruta</button></header>
      {error && <div className="tl-rutas-alerta tl-rutas-alerta--error" role="alert"><span>{error}</span><button type="button" onClick={() => { setError(null); cargarRutas() }} aria-label="Reintentar carga">Reintentar</button></div>}
      <RutaFilterBar busqueda={busqueda} onBusquedaChange={setBusqueda} filtroEstado={filtroEstado} onFiltroEstadoChange={setFiltroEstado} totalResultados={rutasFiltradas.length} />
      <RutaTable rutas={cargando ? null : rutasFiltradas} tieneRutas={rutas.length > 0} procesandoId={procesandoId} onConsultar={consultarRuta} onEditar={(ruta) => setModal({ tipo: 'formulario', ruta })} onCambiarEstado={cambiarEstado} />
      <footer className="tl-rutas-footer"><span>{rutasFiltradas.length} {rutasFiltradas.length === 1 ? 'ruta encontrada' : 'rutas encontradas'}{totalServidor > limit ? ` de ${totalServidor}` : ''}</span></footer>
      {modal?.tipo === 'detalle' && <RutaDetalleModal ruta={modal.ruta} onCerrar={cerrarModal} onEditar={() => setModal({ tipo: 'formulario', ruta: modal.ruta })} />}
      {modal?.tipo === 'formulario' && <RutaFormModal ruta={modal.ruta} onCerrar={cerrarModal} onGuardar={guardarRuta} />}
    </section>
  )
}