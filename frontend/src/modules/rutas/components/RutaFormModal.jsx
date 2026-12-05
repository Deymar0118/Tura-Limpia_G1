import { useEffect, useState } from 'react'

export default function RutaFormModal({ ruta, onCerrar, onGuardar }) {
  const [nombre, setNombre] = useState('')
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    setNombre(ruta?.nombre || '')
    setError(null)
  }, [ruta])

  async function handleSubmit(event) {
    event.preventDefault()
    if (!nombre.trim()) {
      setError('El nombre de la ruta es obligatorio.')
      return
    }
    setGuardando(true)
    setError(null)
    try {
      await onGuardar({ nombre: nombre.trim() })
    } catch (err) {
      setError(err?.message || 'No fue posible guardar la ruta.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="tl-rutas-modal-overlay" onClick={onCerrar}>
      <section className="tl-rutas-modal" role="dialog" aria-modal="true" aria-labelledby="ruta-formulario-titulo" onClick={(event) => event.stopPropagation()}>
        <header className="tl-rutas-modal-header">
          <div><span className="tl-rutas-badge">Gestión de rutas</span><h2 id="ruta-formulario-titulo">{ruta ? 'Editar ruta' : 'Registrar ruta'}</h2></div>
          <button type="button" className="tl-rutas-modal-close" onClick={onCerrar} aria-label="Cerrar formulario">×</button>
        </header>
        {error && <div className="tl-rutas-form-error" role="alert">{error}</div>}
        <form className="tl-rutas-form" onSubmit={handleSubmit}>
          <label htmlFor="ruta-nombre">Nombre de la ruta</label>
          <input id="ruta-nombre" type="text" value={nombre} onChange={(event) => setNombre(event.target.value)} disabled={guardando} autoFocus />
          <p className="tl-rutas-form-helper">El identificador de la ruta será generado por el backend.</p>
          <footer className="tl-rutas-modal-actions">
            <button type="button" className="tl-rutas-btn tl-rutas-btn--secondary" onClick={onCerrar} disabled={guardando}>Cancelar</button>
            <button type="submit" className="tl-rutas-btn tl-rutas-btn--primary" disabled={guardando}>{guardando ? 'Guardando...' : ruta ? 'Guardar cambios' : 'Registrar ruta'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}
