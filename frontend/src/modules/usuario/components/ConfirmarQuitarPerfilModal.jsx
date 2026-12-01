import './ConfirmarQuitarPerfilModal.css'

const ETIQUETAS_ROL = {
  gerente: 'Gerente',
  trabajador: 'Trabajador',
  ciudadano: 'Ciudadano',
}

export default function ConfirmarQuitarPerfilModal({
  solicitud,
  enviando,
  onCerrar,
  onConfirmar,
}) {
  if (!solicitud) return null

  const { usuario, rol } = solicitud

  return (
    <div
      className="quitar-perfil-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-quitar-perfil"
    >
      <div className="quitar-perfil-card">
        <h2 id="titulo-quitar-perfil">Desactivar perfil</h2>
        <p>
          ¿Seguro que deseas desactivar el perfil{' '}
          <strong>{ETIQUETAS_ROL[rol] || rol}</strong> del usuario{' '}
          <strong>{usuario.nombre}</strong>?
        </p>

        <div className="quitar-perfil-acciones">
          <button
            type="button"
            className="btn-quitar-cancelar"
            onClick={onCerrar}
            disabled={enviando}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-quitar-confirmar"
            disabled={enviando}
            onClick={() =>
              onConfirmar({
                usuario_id: usuario.id,
                rol,
              })
            }
          >
            {enviando ? 'Desactivando...' : 'Sí, desactivar perfil'}
          </button>
        </div>
      </div>
    </div>
  )
}
