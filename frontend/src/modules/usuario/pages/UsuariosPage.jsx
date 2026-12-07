import { useCallback, useEffect, useMemo, useState } from 'react'
import AsignarPerfilModal from '../components/AsignarPerfilModal'
import ConfirmarQuitarPerfilModal from '../components/ConfirmarQuitarPerfilModal'
import UsuarioTable from '../components/UsuarioTable'
import usuariosLandscape from '../../../shared/assets/Gestión de usuarios en ciudad portuaria.png'
import {
  asignarPerfilUsuario,
  cambiarEstadoUsuario,
  desactivarPerfilUsuario,
  listarUsuarios,
  obtenerMensajeUsuario,
} from '../services/usuarioService'
import './UsuariosPage.css'

const ROLES_DISPONIBLES = ['gerente', 'trabajador', 'ciudadano']

const OPCIONES_FILTRO_ROL = [
  { valor: '', etiqueta: 'Todos los roles' },
  { valor: 'admin', etiqueta: 'Administrador' },
  { valor: 'gerente', etiqueta: 'Gerente' },
  { valor: 'trabajador', etiqueta: 'Trabajador' },
  { valor: 'ciudadano', etiqueta: 'Ciudadano' },
]

const LIMITE_POR_PAGINA = 20

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [total, setTotal] = useState(0)
  const [hasNext, setHasNext] = useState(false)
  const [offset, setOffset] = useState(0)

  const [rolFiltro, setRolFiltro] = useState('')
  const [busqueda, setBusqueda] = useState('')

  const [cargando, setCargando] = useState(true)
  const [procesandoId, setProcesandoId] = useState(null)
  const [enviandoModal, setEnviandoModal] = useState(false)

  const [alerta, setAlerta] = useState(null)
  const [usuarioParaAsignar, setUsuarioParaAsignar] = useState(null)
  const [solicitudQuitarPerfil, setSolicitudQuitarPerfil] = useState(null)

  const cargarUsuarios = useCallback(
    async (signal) => {
      setCargando(true)
      try {
        const respuesta = await listarUsuarios({
          offset,
          limit: LIMITE_POR_PAGINA,
          rol: rolFiltro || undefined,
          signal,
        })
        setUsuarios(respuesta?.items || [])
        setTotal(respuesta?.total ?? 0)
        setHasNext(Boolean(respuesta?.has_next))
      } catch (error) {
        if (error?.name === 'AbortError') return
        setAlerta({ tipo: 'error', texto: obtenerMensajeUsuario(error) })
      } finally {
        if (!signal?.aborted) setCargando(false)
      }
    },
    [offset, rolFiltro],
  )

  useEffect(() => {
    const controller = new AbortController()
    cargarUsuarios(controller.signal)
    return () => controller.abort()
  }, [cargarUsuarios])

  useEffect(() => {
    if (!alerta) return

    const timer = setTimeout(() => {
      setAlerta(null)
    }, 2000)

    return () => clearTimeout(timer)
  }, [alerta])

  const usuariosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase()
    if (!termino) return usuarios
    return usuarios.filter(
      (u) =>
        u.nombre?.toLowerCase().includes(termino) ||
        u.email?.toLowerCase().includes(termino),
    )
  }, [usuarios, busqueda])

  function reemplazarUsuarioEnLista(usuarioActualizado) {
    setUsuarios((prev) =>
      prev.map((item) => (item.id === usuarioActualizado.id ? usuarioActualizado : item)),
    )
  }

  async function handleCambiarEstado(usuario) {
    setAlerta(null)
    setProcesandoId(usuario.id)
    try {
      const nuevoEstado = !usuario.is_active
      const actualizado = await cambiarEstadoUsuario(usuario.id, {
        is_active: nuevoEstado,
      })
      reemplazarUsuarioEnLista(actualizado)
      setAlerta({
        tipo: 'exito',
        texto: `Usuario ${actualizado.nombre} ${actualizado.is_active ? 'activado' : 'desactivado'} correctamente.`,
      })
    } catch (error) {
      setAlerta({ tipo: 'error', texto: obtenerMensajeUsuario(error) })
    } finally {
      setProcesandoId(null)
    }
  }

  async function handleConfirmarAsignarPerfil(payload) {
    setAlerta(null)
    setEnviandoModal(true)
    try {
      const actualizado = await asignarPerfilUsuario(payload)
      reemplazarUsuarioEnLista(actualizado)
      setUsuarioParaAsignar(null)
      setAlerta({
        tipo: 'exito',
        texto: `Perfil "${payload.rol}" asignado a ${actualizado.nombre}.`,
      })
    } catch (error) {
      setAlerta({ tipo: 'error', texto: obtenerMensajeUsuario(error) })
    } finally {
      setEnviandoModal(false)
    }
  }

  async function handleConfirmarQuitarPerfil(payload) {
    setAlerta(null)
    setEnviandoModal(true)
    try {
      const actualizado = await desactivarPerfilUsuario(payload)
      if (rolFiltro && !(actualizado.roles || []).includes(rolFiltro)) {
        setUsuarios((prev) => prev.filter((u) => u.id !== actualizado.id))
        setTotal((prev) => Math.max(0, prev - 1))
      } else {
        reemplazarUsuarioEnLista(actualizado)
      }
      setSolicitudQuitarPerfil(null)
      setAlerta({
        tipo: 'exito',
        texto: `Perfil "${payload.rol}" desactivado en ${actualizado.nombre}.`,
      })
    } catch (error) {
      setAlerta({ tipo: 'error', texto: obtenerMensajeUsuario(error) })
    } finally {
      setEnviandoModal(false)
    }
  }

  function handleCambioFiltroRol(nuevoRol) {
    setRolFiltro(nuevoRol)
    setOffset(0)
    setAlerta(null)
  }

  const inicioRango = total === 0 ? 0 : offset + 1
  const finRango = Math.min(offset + usuarios.length, total)

  return (
    <section className="usuarios-page">
      <header className="usuarios-welcome-banner">
        <div className="usuarios-welcome-text">
          <span className="usuarios-welcome-badge">Administración de accesos</span>
          <h1>Gestión de Usuarios</h1>
          <p>
            Administra cuentas registradas, perfiles operativos asignados y estado de acceso al sistema.
          </p>

          <div className="tl-conductores-header-acciones">
            <button
              type="button"
              className="tl-btn-secundario"
              onClick={() => cargarUsuarios()}
              disabled={cargando}
            >
              Actualizar
            </button>
          </div>
        </div>

        <img
          className="usuarios-welcome-landscape"
          src={usuariosLandscape}
          alt=""
          aria-hidden="true"
        />
      </header>

      {alerta && (
        <div className={`usuarios-alerta ${alerta.tipo}`} role="status">
          <span>{alerta.texto}</span>
          <button
            type="button"
            className="usuarios-alerta-cerrar"
            onClick={() => setAlerta(null)}
            aria-label="Cerrar notificación"
          >
            ×
          </button>
        </div>
      )}

      <div className="usuarios-toolbar">
        <div className="usuarios-filtro-grupo">
          <label htmlFor="filtro-rol-usuarios" className="sr-only">
            Filtrar por rol
          </label>
          <select
            id="filtro-rol-usuarios"
            className="usuarios-select-filtro"
            value={rolFiltro}
            onChange={(e) => handleCambioFiltroRol(e.target.value)}
          >
            {OPCIONES_FILTRO_ROL.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.etiqueta}
              </option>
            ))}
          </select>

          <input
            type="search"
            className="usuarios-input-busqueda"
            placeholder="Buscar por nombre o correo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <span className="usuarios-contador-total">
          Total registrados: <strong>{total}</strong>
        </span>
      </div>

      <UsuarioTable
        usuarios={usuariosFiltrados}
        cargando={cargando}
        procesandoId={procesandoId}
        rolesDisponibles={ROLES_DISPONIBLES}
        onAbrirAsignarPerfil={setUsuarioParaAsignar}
        onSolicitarQuitarPerfil={(usuario, rol) => setSolicitudQuitarPerfil({ usuario, rol })}
        onCambiarEstado={handleCambiarEstado}
      />

      <footer className="usuarios-paginacion">
        <span className="usuarios-paginacion-info">
          Mostrando {inicioRango}–{finRango} de {total} usuarios
        </span>

        <div className="usuarios-paginacion-botones">
          <button
            type="button"
            className="btn-paginacion"
            disabled={cargando || offset === 0}
            onClick={() => setOffset((prev) => Math.max(0, prev - LIMITE_POR_PAGINA))}
          >
            Anterior
          </button>
          <button
            type="button"
            className="btn-paginacion"
            disabled={cargando || !hasNext}
            onClick={() => setOffset((prev) => prev + LIMITE_POR_PAGINA)}
          >
            Siguiente
          </button>
        </div>
      </footer>

      <AsignarPerfilModal
        usuario={usuarioParaAsignar}
        rolesDisponibles={ROLES_DISPONIBLES}
        enviando={enviandoModal}
        onCerrar={() => setUsuarioParaAsignar(null)}
        onConfirmar={handleConfirmarAsignarPerfil}
      />

      <ConfirmarQuitarPerfilModal
        solicitud={solicitudQuitarPerfil}
        enviando={enviandoModal}
        onCerrar={() => setSolicitudQuitarPerfil(null)}
        onConfirmar={handleConfirmarQuitarPerfil}
      />
    </section>
  )
}
