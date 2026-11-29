    import { Pencil, Trash2 } from 'lucide-react'
    import './ConductorTable.css'

    function ConductorTable({
    conductores = [],
    onEditar,
    onEliminar,
    onCambiarEstado,
    }) {
    return (
        <section className="conductores-table-container">

        <table className="conductores-table">

            <thead>
            <tr>
                <th>Conductor</th>
                <th>Documento</th>
                <th>Correo electrónico</th>
                <th>Licencia</th>
                <th>Vence licencia</th>
                <th>Estado</th>
                <th>Acciones</th>
            </tr>
            </thead>

            <tbody>

            {conductores.length === 0 ? (

                <tr>
                <td colSpan="7" className="tabla-vacia">
                    No hay conductores registrados.
                </td>
                </tr>

            ) : (

                conductores.map((conductor) => (

                <tr key={conductor.id}>

                    {/* CONDUCTOR */}
                    <td>
                    <div className="conductor-info">

                        <div className="conductor-avatar">
                        {conductor.nombre
                            ?.charAt(0)
                            .toUpperCase()}
                        </div>

                        <span>
                        {conductor.nombre}
                        </span>

                    </div>
                    </td>

                    {/* DOCUMENTO */}
                    <td>
                    {conductor.documento}
                    </td>

                    {/* CORREO */}
                    <td>
                    {conductor.correo}
                    </td>

                    {/* LICENCIA */}
                    <td>
                    {conductor.licencia}
                    </td>

                    {/* VENCIMIENTO */}
                    <td>
                    {conductor.fechaVencimiento}
                    </td>

                    {/* ESTADO */}
                    <td>

                    <button
                        type="button"
                        className={`switch ${
                        conductor.activo
                            ? 'switch-activo'
                            : 'switch-inactivo'
                        }`}
                        onClick={() =>
                        onCambiarEstado(conductor)
                        }
                        title={
                        conductor.activo
                            ? 'Desactivar conductor'
                            : 'Activar conductor'
                        }
                    >
                        <span></span>
                    </button>

                    </td>

                    {/* ACCIONES */}
                    <td>

                    <div className="acciones">

                        {/* EDITAR */}
                        <button
                        type="button"
                        className="btn-editar"
                        onClick={() =>
                            onEditar(conductor)
                        }
                        title="Editar conductor"
                        >
                        <Pencil size={16} aria-hidden="true" />
                        </button>

                        {/* ELIMINAR */}
                        <button
                        type="button"
                        className="btn-eliminar"
                        onClick={() =>
                            onEliminar(conductor)
                        }
                        title="Eliminar conductor"
                        >
                        <Trash2 size={16} aria-hidden="true" />
                        </button>

                    </div>

                    </td>

                </tr>

                ))

            )}

            </tbody>

        </table>


        {/* PIE DE TABLA */}
        <div className="tabla-footer">

            <span>
            Mostrando {conductores.length} conductores
            </span>

        </div>

        </section>
    )
    }

    export default ConductorTable