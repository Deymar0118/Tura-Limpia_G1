import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ConductorForm from '../components/ConductorForm'
import {
  actualizarConductor,
  obtenerConductorPorId,
  obtenerMensajeConductor,
} from '../services/conductorService'
import './ConductoresPage.css'

export default function EditarConductor() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [conductor, setConductor] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [errorMsg, setErrorMsg] = useState(null)

  useEffect(() => {
    if (!id) return
    const controller = new AbortController()
    setCargando(true)

    obtenerConductorPorId(id, { signal: controller.signal })
      .then((data) => setConductor(data))
      .catch((error) => {
        if (error?.name === 'AbortError') return
        setErrorMsg(obtenerMensajeConductor(error))
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false)
      })

    return () => controller.abort()
  }, [id])

  async function handleActualizar(payload) {
    setErrorMsg(null)
    setEnviando(true)
    try {
      await actualizarConductor(id, payload)
      navigate('/admin/conductores', {
        replace: true,
        state: { mensaje: 'Datos del conductor actualizados correctamente.' },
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
          <span className="tl-conductores-badge">Edición de registro</span>
          <h1>Editar Conductor</h1>
          <p>Actualiza la información documental y de licencia del conductor seleccionado.</p>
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

      {cargando ? (
        <div className="tl-conductores-vacio">
          <p>Cargando información del conductor...</p>
        </div>
      ) : (
        <ConductorForm
          modo="editar"
          valoresIniciales={conductor}
          enviando={enviando}
          onCancelar={() => navigate('/admin/conductores')}
          onSubmit={handleActualizar}
        />
      )}
    </section>
  )
}
