    import { useState } from 'react'
    import { useNavigate } from 'react-router-dom'
    import './RegistrarConductor.css'

    function RegistrarConductor() {
    const navigate = useNavigate()

    const [formulario, setFormulario] = useState({
        nombre: '',
        tipoDocumento: '',
        documento: '',
        correo: '',
        licencia: '',
        categoriaLicencia: '',
        fechaVencimiento: '',
        activo: true,
    })

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormulario((prev) => ({
        ...prev,
        [name]: value,
        }))
    }

    const handleEstado = () => {
        setFormulario((prev) => ({
        ...prev,
        activo: !prev.activo,
        }))
    }

    const handleCancelar = () => {
        navigate('/admin/conductores')
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        // Por ahora solo mostramos los datos.
        // Aquí posteriormente conectaremos el servicio del backend.
        console.log('Datos del conductor:', formulario)
    }

    return (
        <main className="registrar-conductor-page">

        {/* ENCABEZADO */}
        <section className="registrar-header">

            <button
            type="button"
            className="btn-volver"
            onClick={handleCancelar}
            >
            <span>←</span>
            Volver a Conductores
            </button>

            <div className="registrar-header-content">

            <div className="registrar-titulo">

                <span className="registrar-tag">
                <span className="tag-icon">♙</span>
                Registrar Conductor
                </span>

                <h1>Nuevo Conductor</h1>

                <p>
                Ingresa la información del conductor para registrarlo
                en el sistema.
                </p>

            </div>

            <div className="licencia-ilustracion">
                <div className="licencia-card">

                <div className="licencia-titulo">
                    LICENCIA DE CONDUCCIÓN
                </div>

                <div className="licencia-contenido">

                    <div className="licencia-foto">
                    <span>👤</span>
                    </div>

                    <div className="licencia-lineas">
                    <span></span>
                    <span></span>
                    <span></span>
                    </div>

                </div>

                <div className="licencia-check">
                    ✓
                </div>

                </div>
            </div>

            </div>

        </section>

        {/* FORMULARIO */}
        <section className="formulario-card">

            <div className="formulario-titulo">
            <div className="formulario-icono">
                ▤
            </div>

            <h2>Información del Conductor</h2>
            </div>

            <form onSubmit={handleSubmit}>

            <div className="formulario-grid">

                {/* NOMBRE */}
                <div className="campo">

                <label htmlFor="nombre">
                    Nombre completo <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ♙
                    </span>

                    <input
                    id="nombre"
                    type="text"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={handleChange}
                    placeholder="Ej. Juan Pérez García"
                    required
                    />

                </div>

                </div>

                {/* TIPO DOCUMENTO */}
                <div className="campo">

                <label htmlFor="tipoDocumento">
                    Tipo de documento de identidad <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ▣
                    </span>

                    <select
                    id="tipoDocumento"
                    name="tipoDocumento"
                    value={formulario.tipoDocumento}
                    onChange={handleChange}
                    required
                    >
                    <option value="">
                        Selecciona un tipo de documento
                    </option>

                    <option value="CC">
                        Cédula de ciudadanía
                    </option>

                    <option value="CE">
                        Cédula de extranjería
                    </option>

                    <option value="TI">
                        Tarjeta de identidad
                    </option>

                    <option value="PPT">
                        Permiso por protección temporal
                    </option>

                    </select>

                    <span className="select-arrow">
                    ▾
                    </span>

                </div>

                </div>

                {/* DOCUMENTO */}
                <div className="campo">

                <label htmlFor="documento">
                    Número de documento <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ▣
                    </span>

                    <input
                    id="documento"
                    type="text"
                    name="documento"
                    value={formulario.documento}
                    onChange={handleChange}
                    placeholder="Ej. 1234567890"
                    required
                    />

                </div>

                </div>

                {/* CORREO */}
                <div className="campo">

                <label htmlFor="correo">
                    Correo electrónico <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ✉
                    </span>

                    <input
                    id="correo"
                    type="email"
                    name="correo"
                    value={formulario.correo}
                    onChange={handleChange}
                    placeholder="Ej. juan.perez@turalimpia.com"
                    required
                    />

                </div>

                </div>

                {/* LICENCIA */}
                <div className="campo">

                <label htmlFor="licencia">
                    Número de licencia <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ▤
                    </span>

                    <input
                    id="licencia"
                    type="text"
                    name="licencia"
                    value={formulario.licencia}
                    onChange={handleChange}
                    placeholder="Ej. 987654321"
                    required
                    />

                </div>

                </div>

                {/* CATEGORÍA */}
                <div className="campo">

                <label htmlFor="categoriaLicencia">
                    Categoría de licencia <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ◉
                    </span>

                    <select
                    id="categoriaLicencia"
                    name="categoriaLicencia"
                    value={formulario.categoriaLicencia}
                    onChange={handleChange}
                    required
                    >
                    <option value="">
                        Selecciona una categoría
                    </option>

                    <option value="A1">A1</option>
                    <option value="A2">A2</option>
                    <option value="B1">B1</option>
                    <option value="B2">B2</option>
                    <option value="B3">B3</option>
                    <option value="C1">C1</option>
                    <option value="C2">C2</option>
                    <option value="C3">C3</option>

                    </select>

                    <span className="select-arrow">
                    ▾
                    </span>

                </div>

                </div>

                {/* FECHA */}
                <div className="campo">

                <label htmlFor="fechaVencimiento">
                    Fecha de vencimiento de la licencia <span>*</span>
                </label>

                <div className="input-container">

                    <span className="input-icon">
                    ▣
                    </span>

                    <input
                    id="fechaVencimiento"
                    type="date"
                    name="fechaVencimiento"
                    value={formulario.fechaVencimiento}
                    onChange={handleChange}
                    required
                    />

                </div>

                </div>

                {/* ESTADO */}
                <div className="campo">

                <label>
                    Estado <span>*</span>
                </label>

                <button
                    type="button"
                    className={`estado-switch ${
                    formulario.activo
                        ? 'estado-activo'
                        : 'estado-inactivo'
                    }`}
                    onClick={handleEstado}
                >

                    <span className="switch-circulo"></span>

                    <span className="estado-texto">
                    {formulario.activo ? 'Activo' : 'Inactivo'}
                    </span>

                </button>

                </div>

            </div>

            {/* BOTONES */}
            <div className="formulario-footer">

                <button
                type="button"
                className="btn-cancelar"
                onClick={handleCancelar}
                >
                <span>×</span>
                Cancelar
                </button>

                <button
                type="submit"
                className="btn-registrar"
                >
                <span>▣</span>
                Registrar Conductor
                </button>

            </div>

            </form>

        </section>

        </main>
    )
    }

    export default RegistrarConductor