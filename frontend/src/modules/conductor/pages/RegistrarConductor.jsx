import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConductorForm from '../components/ConductorForm'
import {
  listarTrabajadoresDisponibles,
  obtenerMensajeConductor,
  registrarConductor,
} from '../services/conductorService'
import './ConductoresPage.css'

export default function RegistrarConductor() {
  const navigate = useNavigate()

  const [trabajadores, setTrabajadores] = useState([])
  const [cargandoTrabajadores, setCargandoTrabajadores] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setCargandoTrabajadores(true)

    listarTrabajadoresDisponibles({ signal: controller.signal })
      .then((lista) => {
        // Filtrar solo trabajadores con cuenta activa
        setTrabajadores(lista.filter((u) => u.is_active))
      })
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setErrorMsg(obtenerMensajeConductor(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargandoTrabajadores(false)
      })

    return () => controller.abort()
  }, [])

  async function handleRegistrar(payload) {
    setErrorMsg(null)
    setEnviando(true)
    try {
      await registrarConductor(payload)
      navigate('/admin/conductores', {
        replace: true,
        state: { mensaje: 'Trabajador asignado como conductor correctamente.' },
      })
    } catch (error) {
      setErrorMsg(obtenerMensajeConductor(error))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="tl-conductor-subvista">
      <header className="tl-conductores-header">
        <div>
          <span className="tl-conductores-badge">Nuevo registro operativo</span>
          <h1>Asignar Trabajador como Conductor</h1>
          <p>
            Selecciona un usuario activo con rol <strong>trabajador</strong> y completa sus datos de licencia.
          </p>
        </div>

        <button
          type="button"
          className="tl-btn-secundario"
          onClick={() => navigate('/admin/conductores')}
          disabled={enviando}
        >
          Volver al listado
        </button>
      </header>

      {errorMsg && (
        <div className="tl-conductores-alerta tl-conductores-alerta--error" role="alert">
          <span>{errorMsg}</span>
        </div>
      )}

      <ConductorForm
        modo="crear"
        trabajadores={trabajadores}
        cargandoTrabajadores={cargandoTrabajadores}
        enviando={enviando}
        onCancelar={() => navigate('/admin/conductores')}
        onSubmit={handleRegistrar}
      />
    </section>
  )
}
