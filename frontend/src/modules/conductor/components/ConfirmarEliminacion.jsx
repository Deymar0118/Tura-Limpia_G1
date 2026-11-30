    import './ConfirmarEliminacion.css'

    function ConfirmarEliminacion({
    conductor,
    onCancelar,
    onConfirmar,
    }) {
    if (!conductor) return null

    return (
        <div className="modal-overlay">

        <div className="modal-eliminacion">

            {/* ICONO */}
            <div className="modal-icono">
            🗑
            </div>

            {/* CONTENIDO */}
            <div className="modal-contenido">

            <h2>Eliminar conductor</h2>

            <p>
                ¿Estás seguro de que deseas eliminar a
                <strong> {conductor.nombre}</strong>?
            </p>

            <span className="modal-advertencia">
                Esta acción no se puede deshacer.
            </span>

            </div>

            {/* BOTONES */}
            <div className="modal-acciones">

            <button
                type="button"
                className="modal-btn-cancelar"
                onClick={onCancelar}
            >
                Cancelar
            </button>

            <button
                type="button"
                className="modal-btn-eliminar"
                onClick={onConfirmar}
            >
                <span>🗑</span>
                Eliminar conductor
            </button>

            </div>

        </div>

        </div>
    )
    }

    export default ConfirmarEliminacion