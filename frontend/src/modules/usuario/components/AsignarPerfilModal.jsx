import { useState } from 'react'
import './AsignarPerfilModal.css'

const ETIQUETAS_ROL = {
  gerente: 'Gerente',
  trabajador: 'Trabajador',
  ciudadano: 'Ciudadano',
}

export default function AsignarPerfilModal({
  usuario,
  rolesDisponibles,
  enviando,
  onCerrar,
  onConfirmar,
}) {
  const rolesPendientes = rolesDisponibles.filter(
    (rol) => !(usuario?.roles || []).includes(rol),
  )

  const [rolSeleccionado, setRolSeleccionado] = useState(rolesPendientes[0] || '')

  if (!usuario) return null

  function handleSubmit(event) {
    event.preventDefault()
    if (!rolSeleccionado) return
    onConfirmar({
      usuario_id: usuario.id,
      rol: rolSeleccionado,
    })
  }

  return (
    <div className="usuario-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="titulo-asignar-perfil">
      <div className="usuario-modal-card">
        <div className="usuario-modal-header">
          <h2 id="titulo-asignar-perfil">Asignar perfil</h2>
          <button
            type="button"
            className="usuario-modal-cerrar"
            onClick={onCerrar}
            disabled={enviando}
            aria-label="Cerrar ventana"
          >
            ×
          </button>
        </div>

        <p className="usuario-modal-descripcion">
          Selecciona el nuevo perfil operativo para <strong>{usuario.nombre}</strong> ({usuario.email}).
        </p>

        <form onSubmit={handleSubmit} className="usuario-modal-form">
          <label className="usuario-modal-label" htmlFor="select-rol-asignar">
            Perfil a asignar
          </label>
          <select
            id="select-rol-asignar"
            className="usuario-modal-select"
            value={rolSeleccionado}
            onChange={(e) => setRolSeleccionado(e.target.value)}
            disabled={enviando || rolesPendientes.length === 0}
            required
          >
            {rolesPendientes.map((rol) => (
              <option key={rol} value={rol}>
                {ETIQUETAS_ROL[rol] || rol}
              </option>
            ))}
          </select>

          <div className="usuario-modal-acciones">
            <button
              type="button"
              className="btn-modal-secundario"
              onClick={onCerrar}
              disabled={enviando}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-modal-primario"
              disabled={enviando || !rolSeleccionado}
            >
              {enviando ? 'Asignando...' : 'Asignar perfil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
