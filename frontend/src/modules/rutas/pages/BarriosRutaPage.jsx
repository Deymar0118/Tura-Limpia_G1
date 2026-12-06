import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  actualizarBarrio,
  cambiarEstadoBarrio,
  listarBarrios,
  obtenerMensajeRuta,
  registrarBarrio,
}from '../services/rutasService' 
import BarrioFormModal from '../components/BarrioFormModal'
import { BarriosTabla } from '../components/BarriosTabla'
import { BarriosToolbar } from '../components/BarriosToolbar'
import './RutasPage.css'

export default function BarriosRutaPage({ onVolverARutas }) {
  const [barrios, setBarrios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [filtroActivo, setFiltroActivo] = useState('todos')
  const [modal, setModal] = useState(null)
  const [procesandoId, setProcesandoId] = useState(null)
  const [error, setError] = useState(null)
  const [notificacion, setNotificacion] = useState(null)

  const mostrarNotificacion = (texto, tipo = 'exito') => {
    setNotificacion({ texto, tipo })
    window.setTimeout(() => setNotificacion(null), 4000)
  }

  const cargarBarrios = useCallback(async () => {
    setCargando(true)
    setError(null)
    try {
      const data = await listarBarrios({ offset: 0, limit: 100 })
      setBarrios(data.items)
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargarBarrios()
  }, [cargarBarrios])

  const barriosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return barrios.filter((b) => {
      const coincideEstado =
        filtroActivo === 'todos' ||
        (filtroActivo === 'activos' && b.is_active) ||
        (filtroActivo === 'inactivos' && !b.is_active)
      const coincideTexto =
        !termino ||
        [b.nombre, b.comuna, b.descripcion]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(termino))
      return coincideEstado && coincideTexto
    })
  }, [barrios, busqueda, filtroActivo])

  const guardarBarrio = async (datos) => {
    const editando = modal?.barrio
    const guardado = editando
      ? await actualizarBarrio(editando.id, datos)
      : await registrarBarrio(datos)

    setBarrios((actuales) =>
      editando
        ? actuales.map((item) => (item.id === editando.id ? guardado : item))
        : [...actuales, guardado]
    )
    mostrarNotificacion(
      editando
        ? 'Barrio actualizado correctamente'
        : 'Barrio registrado correctamente'
    )
    setModal(null)
  }

  const alternarEstado = async (barrio) => {
    setProcesandoId(barrio.id)
    setError(null)
    try {
      const actualizado = await cambiarEstadoBarrio(barrio.id, !barrio.is_active)
      setBarrios((actuales) =>
        actuales.map((item) => (item.id === barrio.id ? actualizado : item))
      )
      mostrarNotificacion(
        actualizado.is_active ? 'Barrio activado' : 'Barrio desactivado'
      )
    } catch (err) {
      setError(obtenerMensajeRuta(err))
    } finally {
      setProcesandoId(null)
    }
  }

  return (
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
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>
      )}

      <header className="tl-rutas-header">
        <div>
          <span className="tl-rutas-badge">Territorio y rutas · Barrios</span>
          <h1>Barrios y Sectores</h1>
          <p>
            Crea los barrios una sola vez para reutilizarlos en distintas rutas.
          </p>
        </div>
        <div className="tl-rutas-acciones">
          {onVolverARutas && (
            <button
              type="button"
              className="tl-rutas-btn tl-rutas-btn--secondary"
              onClick={onVolverARutas}
            >
              ← Volver a Rutas
            </button>
          )}
          <button
            type="button"
            className="tl-rutas-btn tl-rutas-btn--primary"
            onClick={() => setModal({ barrio: null })}
          >
            + Registrar barrio
          </button>
        </div>
      </header>

      {error && (
        <div className="tl-rutas-alerta tl-rutas-alerta--error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={cargarBarrios}>
            Reintentar
          </button>
        </div>
      )}

      <BarriosToolbar
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        filtroActivo={filtroActivo}
        onFiltroActivoChange={setFiltroActivo}
        total={barriosFiltrados.length}
      />

      {cargando ? (
        <div className="tl-rutas-vacio">
          <p>Cargando barrios...</p>
        </div>
      ) : barriosFiltrados.length === 0 ? (
        <div className="tl-rutas-vacio">
          <div className="tl-rutas-vacio-icon" aria-hidden="true">
            ⌖
          </div>
          <h2>No hay barrios registrados</h2>
          <p>
            Usa &ldquo;+ Registrar barrio&rdquo; para crear barrios en el mapa y
            asociarlos a rutas.
          </p>
        </div>
      ) : (
        <BarriosTabla
          barrios={barriosFiltrados}
          procesandoId={procesandoId}
          onEditar={(barrio) => setModal({ barrio })}
          onAlternarEstado={alternarEstado}
        />
      )}

      {modal && (
        <BarrioFormModal
          barrio={modal.barrio}
          onCerrar={() => setModal(null)}
          onGuardar={guardarBarrio}
        />
      )}
    </section>
  )
}