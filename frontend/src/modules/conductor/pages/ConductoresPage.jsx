    import { useState } from 'react'
    import { useNavigate } from 'react-router-dom'
    import { Search } from 'lucide-react'
    import ConductorTable from '../components/ConductorTable'
    import licenciaConductores from '../../../shared/assets/licencia_conductorespages1.png'
    import './ConductoresPage.css'
    import ConfirmarEliminacion from '../components/ConfirmarEliminacion'

    

    function ConductoresPage() {
    const navigate = useNavigate()

    // Por ahora vacío.
    // Posteriormente estos datos vendrán desde el backend.
    //const [conductores, setConductores] = useState([])

    const [conductores, setConductores] = useState([
    {
        id: 1,
        nombre: 'Juan Pérez García',
        tipoDocumento: 'CC',
        documento: '1234567890',
        correo: 'juan.perez@gmail.com',
        licencia: '987654321',
        categoriaLicencia: 'C2',
        fechaVencimiento: '2028-05-15',
        activo: true,
    },
    ])

    const [busqueda, setBusqueda] = useState('')
    const [conductorAEliminar, setConductorAEliminar] = useState(null)
    const conductoresFiltrados = conductores.filter((conductor) => {
        const texto = busqueda.toLowerCase()

        return (
        conductor.nombre?.toLowerCase().includes(texto) ||
        conductor.documento?.toLowerCase().includes(texto) ||
        conductor.correo?.toLowerCase().includes(texto)
        )
    })

    // Ir a registrar conductor
    const handleAgregarConductor = () => {
        navigate('/admin/conductores/registrar')
    }

    // Ir a editar conductor
    const handleEditar = (conductor) => {
    navigate(`/admin/conductores/editar/${conductor.id}`, {
        state: {
        conductor: conductor,
        },
    })
    }

        // Eliminar conductor
    const handleEliminar = (conductor) => {
    setConductorAEliminar(conductor)
    }

        const confirmarEliminacion = () => {
    if (!conductorAEliminar) return

    setConductores((prev) =>
        prev.filter(
        (item) => item.id !== conductorAEliminar.id
        )
    )

    setConductorAEliminar(null)
    }
    // Cambiar estado activo/inactivo
    const handleCambiarEstado = (conductor) => {
        setConductores((prev) =>
        prev.map((item) =>
            item.id === conductor.id
            ? {
                ...item,
                activo: !item.activo,
                }
            : item
        )
        )

        // Después aquí conectaremos el PUT/PATCH del backend.
    }

    return (
        <main className="conductores-page">
        <div className="conductores-container">
        {/* =========================
            ENCABEZADO
        ========================= */}
        <section className="conductores-header">

            <div className="header-content">

            <span className="conductores-tag">
                <span className="conductores-tag-dot" aria-hidden="true" />
                Gestión de Conductores
            </span>

            <h1>Gestión de Conductores</h1>

            <p>
                Administra la información y estado de los conductores
                de Tura Limpia.
            </p>

            </div>

            <div className="header-icon">
            <img
                src={licenciaConductores}
                alt="Licencia de conducción"
            />
            </div>

        </section>


        {/* =========================
            CONTROLES
        ========================= */}
        <section className="conductores-toolbar">
            <div className="buscador">

            <Search className="buscador-icon" size={18} aria-hidden="true" />

            <input
                type="text"
                placeholder="Buscar conductor (nombre, documento o correo)..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
            />

            </div>

            <button
            type="button"
            className="btn-agregar"
            onClick={handleAgregarConductor}
            >
            <span className="btn-icon" aria-hidden="true">+</span>
            Agregar conductor
            </button>

        </section>


        {/* =========================
            TABLA
        ========================= */}
        <ConductorTable
            conductores={conductoresFiltrados}
            onEditar={handleEditar}
            onEliminar={handleEliminar}
            onCambiarEstado={handleCambiarEstado}
        />
        </div>
        <ConfirmarEliminacion
        conductor={conductorAEliminar}
        onCancelar={() => setConductorAEliminar(null)}
        onConfirmar={confirmarEliminacion}
        />
        </main>
    )
    }

    export default ConductoresPage