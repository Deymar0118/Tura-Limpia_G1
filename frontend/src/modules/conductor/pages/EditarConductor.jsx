import { useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import './EditarConductor.css'

function EditarConductor() {
  const navigate = useNavigate()
  const { id } = useParams()

  const location = useLocation()
  const conductor = location.state?.conductor

  // Datos temporales mientras conectamos el backend
const [formulario, setFormulario] = useState({
  nombre: conductor?.nombre || '',
  tipoDocumento: conductor?.tipoDocumento || '',
  documento: conductor?.documento || '',
  correo: conductor?.correo || '',
  licencia: conductor?.licencia || '',
  categoriaLicencia: conductor?.categoriaLicencia || '',
  fechaVencimiento: conductor?.fechaVencimiento || '',
  activo: conductor?.activo ?? true,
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

    // Posteriormente aquí conectaremos:
    // actualizarConductor(id, formulario)

    console.log('ID del conductor:', id)
    console.log('Datos actualizados:', formulario)
  }

  return (
    <main className="editar-conductor-page">

      {/* ENCABEZADO */}
      <section className="editar-header">

        <button
          type="button"
          className="btn-volver-editar"
          onClick={handleCancelar}
        >
          <span>←</span>
          Volver a Conductores
        </button>

        <div className="editar-header-content">

          <div className="editar-titulo">

            <span className="editar-tag">
              <span className="tag-icon">✎</span>
              Editar Conductor
            </span>

            <h1>Editar Conductor</h1>

            <p>
              Modifica la información del conductor y guarda
              los cambios realizados.
            </p>

          </div>

          {/* ILUSTRACIÓN */}
          <div className="licencia-ilustracion-editar">

            <div className="licencia-card-editar">

              <div className="licencia-titulo-editar">
                LICENCIA DE CONDUCCIÓN
              </div>

              <div className="licencia-contenido-editar">

                <div className="licencia-foto-editar">
                  <span>👤</span>
                </div>

                <div className="licencia-lineas-editar">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>

              </div>

              <div className="licencia-check-editar">
                ✓
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* FORMULARIO */}
      <section className="editar-formulario-card">

        <div className="editar-formulario-titulo">

          <div className="editar-formulario-icono">
            ✎
          </div>

          <h2>Información del Conductor</h2>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="editar-formulario-grid">

            {/* NOMBRE */}
            <div className="campo-editar">

              <label htmlFor="nombre">
                Nombre completo <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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
            <div className="campo-editar">

              <label htmlFor="tipoDocumento">
                Tipo de documento de identidad <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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

                <span className="select-arrow-editar">
                  ▾
                </span>

              </div>

            </div>

            {/* DOCUMENTO */}
            <div className="campo-editar">

              <label htmlFor="documento">
                Número de documento <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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
            <div className="campo-editar">

              <label htmlFor="correo">
                Correo electrónico <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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
            <div className="campo-editar">

              <label htmlFor="licencia">
                Número de licencia <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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
            <div className="campo-editar">

              <label htmlFor="categoriaLicencia">
                Categoría de licencia <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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

                <span className="select-arrow-editar">
                  ▾
                </span>

              </div>

            </div>

            {/* FECHA */}
            <div className="campo-editar">

              <label htmlFor="fechaVencimiento">
                Fecha de vencimiento de la licencia <span>*</span>
              </label>

              <div className="input-container-editar">

                <span className="input-icon-editar">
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
            <div className="campo-editar">

              <label>
                Estado <span>*</span>
              </label>

              <button
                type="button"
                className={`estado-switch-editar ${
                  formulario.activo
                    ? 'estado-activo-editar'
                    : 'estado-inactivo-editar'
                }`}
                onClick={handleEstado}
              >

                <span className="switch-circulo-editar"></span>

                <span className="estado-texto-editar">
                  {formulario.activo
                    ? 'Activo'
                    : 'Inactivo'}
                </span>

              </button>

            </div>

          </div>

          {/* BOTONES */}
          <div className="editar-formulario-footer">

            <button
              type="button"
              className="btn-cancelar-editar"
              onClick={handleCancelar}
            >
              <span>×</span>
              Cancelar
            </button>

            <button
              type="submit"
              className="btn-guardar-editar"
            >
              <span>✓</span>
              Guardar cambios
            </button>

          </div>

        </form>

      </section>

    </main>
  )
}

export default EditarConductor