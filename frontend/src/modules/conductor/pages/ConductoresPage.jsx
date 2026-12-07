import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import conductoresLandscape from '../../../shared/assets/Gestión de Conductores_ Perfil y Volante.png'
import ConductorTable from '../components/ConductorTable'
import {
  cambiarEstadoConductor,
  listarConductores,
  obtenerMensajeConductor,
} from '../services/conductorService'
import './ConductoresPage.css'

const LIMITE_POR_PAGINA = 20

export default function ConductoresPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [conductores, setConductores] = useState([])
  const [total, setTotal] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [offset, setOffset] = useState(0)

  const [busqueda, setBusqueda] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState('todos')

  const [cargando, setCargando] = useState(true)
  const [procesandoId, setProcesandoId] = useState(null)
  const [alerta, setAlerta] = useState(() =>
    location.state?.mensaje ? { tipo: 'exito', texto: location.state.mensaje } : null,
  )

  const cargarConductores = useCallback(
    async (signal) => {
      setCargando(true)
      try {
        const respuesta = await listarConductores({
          offset,
          limit: LIMITE_POR_PAGINA,
          signal,
        })
        setConductores(respuesta?.items || [])
        setTotal(respuesta?.total ?? 0)
        setHasNext(Boolean(respuesta?.has_next))
      } catch (error) {
        if (error?.name === 'AbortError') return
        setAlerta({ tipo: 'error', texto: obtenerMensajeConductor(error) })
      } finally {
        if (!signal?.aborted) setCargando(false)
      }
    },
    [offset],
  )

  useEffect(() => {
    const controller = new AbortController()
    cargarConductores(controller.signal)
    return () => controller.abort()
  }, [cargarConductores])

  useEffect(() => {
    if (!alerta) return
    const timer = setTimeout(() => setAlerta(null), 4000)
    return () => clearTimeout(timer)
  }, [alerta])

  const conductoresFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    return conductores.filter((c) => {
      if (estadoFiltro === 'activos' && !c.is_active) return false
      if (estadoFiltro === 'inactivos' && c.is_active) return false
      if (!termino) return true

      return (
        c.nombre?.toLowerCase().includes(termino) ||
        c.email?.toLowerCase().includes(termino) ||
        c.numero_documento?.toLowerCase().includes(termino) ||
        c.numero_licencia?.toLowerCase().includes(termino)
      )
    })
  }, [conductores, busqueda, estadoFiltro])

  async function handleCambiarEstado(conductor) {
    setAlerta(null)
    setProcesandoId(conductor.id)
    try {
      const actualizado = await cambiarEstadoConductor(conductor.id, {
        is_active: !conductor.is_active,
      })
      setConductores((prev) =>
        prev.map((item) => (item.id === actualizado.id ? actualizado : item)),
      )
      setAlerta({
        tipo: 'exito',
        texto: `Conductor ${actualizado.nombre} ${
          actualizado.is_active ? 'activado' : 'desactivado'
        } correctamente.`,
      })
    } catch (error) {
      setAlerta({ tipo: 'error', texto: obtenerMensajeConductor(error) })
    } finally {
      setProcesandoId(null)
    }
  }

  const inicioRango = total === 0 ? 0 : offset + 1
  const finRango = Math.min(offset + conductores.length, total)

  return (
    <section className="tl-conductores-page">
      <header className="tl-conductores-header conductores-welcome-banner">
        <div className="conductores-welcome-text">
          <span className="tl-conductores-badge">Operación y flota</span>
          <h1>Gestión de Conductores</h1>
          <p>
            Asigna usuarios con rol trabajador como conductores y administra sus licencias y estados.
          </p>

          <div className="tl-conductores-header-acciones">
            <button
              type="button"
              className="tl-btn-secundario"
              onClick={() => cargarConductores()}
              disabled={cargando}
            >
              Actualizar
            </button>

            <button
              type="button"
              className="tl-btn-primario"
              onClick={() => navigate('/admin/conductores/registrar')}
            >
              + Asignar Conductor
            </button>
          </div>
        </div>

        <img
          className="conductores-welcome-landscape"
          src={conductoresLandscape}
          alt=""
          aria-hidden="true"
        />
      </header>

      {alerta && (
        <div
          className={`tl-conductores-alerta tl-conductores-alerta--${alerta.tipo}`}
          role="status"
        >
          <span>{alerta.texto}</span>
          <button
            type="button"
            className="tl-conductores-alerta-cerrar"
            onClick={() => setAlerta(null)}
            aria-label="Cerrar notificación"
          >
            ×
          </button>
        </div>
      )}

      <div className="tl-conductores-toolbar">
        <div className="tl-conductores-filtros">
          <select
            className="tl-conductores-select"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
            aria-label="Filtrar por estado"
          >
            <option value="todos">Todos los estados</option>
            <option value="activos">Solo activos</option>
            <option value="inactivos">Solo inactivos</option>
          </select>

          <input
            type="search"
            className="tl-conductores-busqueda"
            placeholder="Buscar por nombre, correo, documento o licencia..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <span className="tl-conductores-total">
          Total conductores: <strong>{total}</strong>
        </span>
      </div>

      <ConductorTable
        conductores={conductoresFiltrados}
        cargando={cargando}
        procesandoId={procesandoId}
        onEditar={(id) => navigate(`/admin/conductores/editar/${id}`)}
        onCambiarEstado={handleCambiarEstado}
      />

      <footer className="tl-conductores-footer">
        <span className="tl-conductores-rango">
          Mostrando {inicioRango}–{finRango} de {total} conductores
        </span>

        <div className="tl-conductores-paginacion">
          <button
            type="button"
            className="tl-btn-pagina"
            disabled={cargando || offset === 0}
            onClick={() => setOffset((prev) => Math.max(0, prev - LIMITE_POR_PAGINA))}
          >
            Anterior
          </button>
          <button
            type="button"
            className="tl-btn-pagina"
            disabled={cargando || !hasNext}
            onClick={() => setOffset((prev) => prev + LIMITE_POR_PAGINA)}
          >
            Siguiente
          </button>
        </div>
      </footer>
    </section>
  )
}
