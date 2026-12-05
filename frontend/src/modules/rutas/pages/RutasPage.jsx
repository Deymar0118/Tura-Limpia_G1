import { useMemo, useState } from 'react'
import RutaTable from '../components/RutaTable'
import RutaFilterBar from '../components/RutaFilterBar'
import RutaDetalleModal from '../components/RutaDetalleModal'
import RutaFormModal from '../components/RutaFormModal'
import './RutasPage.css'

/**
 * Estructura visual inicial del módulo de rutas.
 * La fuente de datos y las operaciones se conectarán en una etapa posterior.
 */
export default function RutasPage({
  initialRutas = [],
  cargando = false,
  onCrear,
  onActualizar,
  onCambiarEstado,
}) {
  const [rutas, setRutas] = useState(initialRutas)
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState(null)
  const [procesandoId, setProcesandoId] = useState(null)
  const [error, setError] = useState(null)
  const [notificacion, setNotificacion] = useState(null)

  const rutasFiltradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    if (!termino) return rutas
    return rutas.filter((ruta) =>
      [ruta.nombre, ruta.id, ruta.identificador, ruta.id_ruta]
        .filter(Boolean)
        .some((valor) => String(valor).toLowerCase().includes(termino)),
    )
  }, [rutas, busqueda])

  const cerrarModal = () => setModal(null)

  const mostrarNotificacion = (texto, tipo = 'exito') => {
    setNotificacion({ texto, tipo })
    window.setTimeout(() => setNotificacion(null), 4000)
  }

  const guardarRuta = async (datos) => {
    setError(null)
    try {
      if (modal?.ruta) {
        if (onActualizar) await onActualizar(modal.ruta, datos)
        setRutas((actuales) => actuales.map((ruta) => (
          ruta === modal.ruta || ruta.id === modal.ruta.id || ruta.id_ruta === modal.ruta.id_ruta
            ? { ...ruta, ...datos }
            : ruta
        )))
        mostrarNotificacion('Ruta actualizada correctamente')
      } else {
        if (onCrear) await onCrear(datos)
        mostrarNotificacion('Ruta lista para ser registrada')
      }
      cerrarModal()
    } catch (err) {
      setError(err?.message || 'No fue posible completar la operación')
    }
  }

  const cambiarEstado = async (ruta) => {
    const identificador = ruta.id ?? ruta.id_ruta ?? ruta.identificador
    setProcesandoId(identificador)
    setError(null)
    try {
      const activa = ruta.is_active === false
      if (onCambiarEstado) await onCambiarEstado(ruta, activa)
      setRutas((actuales) => actuales.map((item) => (
        item === ruta || item.id === ruta.id || item.id_ruta === ruta.id_ruta
          ? { ...item, is_active: activa }
          : item
      )))
      mostrarNotificacion(activa ? 'Ruta activada correctamente' : 'Ruta suspendida correctamente')
    } catch (err) {
      setError(err?.message || 'No fue posible cambiar el estado de la ruta')
    } finally {
      setProcesandoId(null)
    }
  }

  return (
    <section className="tl-rutas-page">
      {notificacion && (
        <div className={`tl-rutas-alerta tl-rutas-alerta--${notificacion.tipo}`} role="status">
          <span>{notificacion.texto}</span>
          <button type="button" onClick={() => setNotificacion(null)} aria-label="Cerrar notificación">×</button>
        </div>
      )}

      <header className="tl-rutas-header">
        <div>
          <span className="tl-rutas-badge">Operación y territorio</span>
          <h1>Territorio y Rutas</h1>
          <p>Consulta y administra las rutas registradas en el sistema.</p>
        </div>
        <button type="button" className="tl-rutas-btn tl-rutas-btn--primary" onClick={() => setModal({ tipo: 'formulario' })}>
          + Registrar ruta
        </button>
      </header>

      {error && (
        <div className="tl-rutas-alerta tl-rutas-alerta--error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} aria-label="Cerrar error">×</button>
        </div>
      )}

      <RutaFilterBar busqueda={busqueda} onBusquedaChange={setBusqueda} totalResultados={rutasFiltradas.length} />

      <RutaTable
        rutas={cargando ? null : rutasFiltradas}
        tieneRutas={rutas.length > 0}
        procesandoId={procesandoId}
        onConsultar={(ruta) => setModal({ tipo: 'detalle', ruta })}
        onEditar={(ruta) => setModal({ tipo: 'formulario', ruta })}
        onCambiarEstado={cambiarEstado}
      />

      <footer className="tl-rutas-footer">
        <span>{rutasFiltradas.length} {rutasFiltradas.length === 1 ? 'ruta encontrada' : 'rutas encontradas'}</span>
      </footer>

      {modal?.tipo === 'detalle' && (
        <RutaDetalleModal ruta={modal.ruta} onCerrar={cerrarModal} onEditar={() => setModal({ tipo: 'formulario', ruta: modal.ruta })} />
      )}
      {modal?.tipo === 'formulario' && (
        <RutaFormModal ruta={modal.ruta} onCerrar={cerrarModal} onGuardar={guardarRuta} />
      )}
    </section>
  )
}
