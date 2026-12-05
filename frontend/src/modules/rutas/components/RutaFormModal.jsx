import { useEffect, useState } from 'react'

/* eslint-disable react-hooks/set-state-in-effect */
export default function RutaFormModal({ ruta, onCerrar, onGuardar }) {
  const [formulario, setFormulario] = useState({ nombre: '', descripcion: '', tipo_servicio: '' })
  const estadoRuta = ruta ? ruta.estado : 'activa'
  const estadoConocido = estadoRuta === 'activa' || estadoRuta === 'suspendida'
  const [barriosDisponibles] = useState([])
  const [barriosSeleccionados, setBarriosSeleccionados] = useState([])
  const [error, setError] = useState(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    // El modal sincroniza el formulario con la ruta que se está editando.
    setFormulario({
      nombre: ruta?.nombre || '',
      descripcion: ruta?.descripcion || '',
      tipo_servicio: ruta?.tipo_servicio || '',
    })
    setBarriosSeleccionados(Array.isArray(ruta?.barrios) ? ruta.barrios : [])
    setError(null)
  }, [ruta])

  const cambiarCampo = (event) => {
    const { name, value } = event.target
    setFormulario((actual) => ({ ...actual, [name]: value }))
  }

  const seleccionarBarrio = (event) => {
    const barrioId = event.target.value
    if (!barrioId) return
    const barrio = barriosDisponibles.find((item) => String(item.id) === barrioId)
    if (barrio && !barriosSeleccionados.some((item) => String(item.id) === barrioId)) {
      setBarriosSeleccionados((actuales) => [...actuales, barrio])
    }
    event.target.value = ''
  }

  const eliminarBarrio = (barrioId) => {
    setBarriosSeleccionados((actuales) => actuales.filter((item) => String(item.id) !== String(barrioId)))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!formulario.nombre.trim() || !formulario.tipo_servicio.trim()) {
      setError('El nombre y el tipo de servicio son obligatorios.')
      return
    }
    setGuardando(true)
    setError(null)
    try {
      await onGuardar({
        nombre: formulario.nombre.trim(),
        descripcion: formulario.descripcion.trim() || null,
        tipo_servicio: formulario.tipo_servicio.trim(),
      })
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
          <input id="ruta-nombre" name="nombre" type="text" value={formulario.nombre} onChange={cambiarCampo} disabled={guardando} autoFocus maxLength={100} placeholder="Ejemplo: Zona Norte - Centro" />
          <label htmlFor="ruta-descripcion">Descripción</label>
          <textarea id="ruta-descripcion" name="descripcion" value={formulario.descripcion} onChange={cambiarCampo} disabled={guardando} maxLength={500} rows="3" placeholder="Ejemplo: Recorrido de recolección de residuos ordinarios." />
          <label htmlFor="ruta-barrios">Barrios y sectores</label>
          <div className="tl-rutas-barrios-control">
            <select id="ruta-barrios" defaultValue="" onChange={seleccionarBarrio} disabled={guardando || barriosDisponibles.length === 0}>
            <option value="">{barriosDisponibles.length ? 'Seleccionar barrio' : 'Catálogo de barrios no disponible'}</option>
              {barriosDisponibles.map((barrio) => <option key={barrio.id} value={barrio.id}>{barrio.nombre}</option>)}
            </select>
          </div>
          {barriosSeleccionados.length > 0 ? (
            <div className="tl-rutas-chips" aria-label="Barrios y sectores seleccionados">
              {barriosSeleccionados.map((barrio) => (
                <span className="tl-rutas-chip" key={barrio.id}>
                  {barrio.nombre}
                  <button type="button" onClick={() => eliminarBarrio(barrio.id)} disabled={guardando} aria-label={`Eliminar ${barrio.nombre}`}>×</button>
                </span>
              ))}
            </div>
          ) : <p className="tl-rutas-form-helper">No hay barrios asociados disponibles para seleccionar.</p>}
          <label htmlFor="ruta-tipo-servicio">Tipo de servicio</label>
          <input id="ruta-tipo-servicio" name="tipo_servicio" type="text" value={formulario.tipo_servicio} onChange={cambiarCampo} disabled={guardando} maxLength={50} placeholder="Ejemplo: Recolección de residuos ordinarios" />
          <div className={`tl-rutas-estado ${estadoConocido ? `tl-rutas-estado--${estadoRuta}` : 'tl-rutas-estado--desconocido'}`}>
            {estadoConocido && <span className="tl-rutas-estado-dot" aria-hidden="true" />}
            {estadoConocido ? (estadoRuta === 'activa' ? 'Activa' : 'Suspendida') : 'Estado no disponible'}
          </div>
          <footer className="tl-rutas-modal-actions">
            <button type="button" className="tl-rutas-btn tl-rutas-btn--secondary" onClick={onCerrar} disabled={guardando}>Cancelar</button>
            <button type="submit" className="tl-rutas-btn tl-rutas-btn--primary" disabled={guardando}>{guardando ? 'Guardando...' : ruta ? 'Guardar cambios' : 'Registrar ruta'}</button>
          </footer>
        </form>
      </section>
    </div>
  )
}
