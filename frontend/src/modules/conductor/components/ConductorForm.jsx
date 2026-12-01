import { useEffect, useMemo, useState } from 'react'
import './ConductorForm.css'

export default function ConductorForm({
  modo = 'crear', // 'crear' | 'editar'
  valoresIniciales = null,
  trabajadores = [],
  cargandoTrabajadores = false,
  enviando = false,
  onCancelar,
  onSubmit,
}) {
  const [filtroTrabajador, setFiltroTrabajador] = useState('')
  const [usuarioId, setUsuarioId] = useState('')
  const [tipoDocumento, setTipoDocumento] = useState('CC')
  const [numeroDocumento, setNumeroDocumento] = useState('')
  const [numeroLicencia, setNumeroLicencia] = useState('')
  const [categoriaLicencia, setCategoriaLicencia] = useState('C2')
  const [fechaVencimientoLicencia, setFechaVencimientoLicencia] = useState('')
  const [errorLocal, setErrorLocal] = useState(null)

  // Inicializar valores cuando estamos en modo edición
  useEffect(() => {
    if (!valoresIniciales) return
    setUsuarioId(valoresIniciales.usuario_id || '')
    setTipoDocumento(valoresIniciales.tipo_documento || 'CC')
    setNumeroDocumento(valoresIniciales.numero_documento || '')
    setNumeroLicencia(valoresIniciales.numero_licencia || '')
    setCategoriaLicencia(valoresIniciales.categoria_licencia || 'C2')
    setFechaVencimientoLicencia(
      valoresIniciales.fecha_vencimiento_licencia
        ? String(valoresIniciales.fecha_vencimiento_licencia).split('T')[0]
        : '',
    )
  }, [valoresIniciales])

  // Seleccionar el primer trabajador disponible por defecto al crear
  useEffect(() => {
    if (modo !== 'crear') return
    if (!usuarioId && trabajadores.length > 0) {
      setUsuarioId(trabajadores[0].id)
    }
  }, [modo, trabajadores, usuarioId])

  const trabajadoresFiltrados = useMemo(() => {
    const q = filtroTrabajador.trim().toLowerCase()
    if (!q) return trabajadores
    return trabajadores.filter(
      (t) =>
        t.nombre?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q),
    )
  }, [trabajadores, filtroTrabajador])

  const trabajadorSeleccionado = useMemo(() => {
    if (modo === 'editar' && valoresIniciales) {
      return {
        id: valoresIniciales.usuario_id,
        nombre: valoresIniciales.nombre,
        email: valoresIniciales.email,
        is_active: valoresIniciales.is_active,
      }
    }
    return trabajadores.find((t) => String(t.id) === String(usuarioId)) || null
  }, [modo, valoresIniciales, trabajadores, usuarioId])

  function handleFormSubmit(event) {
    event.preventDefault()
    setErrorLocal(null)

    if (!usuarioId) {
      setErrorLocal('Debes seleccionar un usuario con rol trabajador.')
      return
    }

    onSubmit({
      usuario_id: String(usuarioId),
      tipo_documento: tipoDocumento.trim().toUpperCase(),
      numero_documento: numeroDocumento.trim(),
      numero_licencia: numeroLicencia.trim(),
      categoria_licencia: categoriaLicencia.trim().toUpperCase(),
      fecha_vencimiento_licencia: fechaVencimientoLicencia,
    })
  }

  return (
    <form className="tl-conductor-form-card" onSubmit={handleFormSubmit}>
      {errorLocal && (
        <div className="tl-conductor-form-error" role="alert">
          {errorLocal}
        </div>
      )}

      {modo === 'crear' ? (
        <div className="tl-conductor-bloque-usuario">
          <div className="tl-conductor-campo">
            <label htmlFor="buscar-trabajador">
              Buscar usuario trabajador (por nombre o correo)
            </label>
            <input
              id="buscar-trabajador"
              type="search"
              placeholder="Ej. Luis Cabezas o correo@turalimpia.com"
              value={filtroTrabajador}
              onChange={(e) => setFiltroTrabajador(e.target.value)}
              disabled={cargandoTrabajadores || enviando}
            />
          </div>

          <div className="tl-conductor-campo">
            <label htmlFor="select-trabajador">Seleccionar trabajador *</label>
            <select
              id="select-trabajador"
              value={usuarioId}
              onChange={(e) => setUsuarioId(e.target.value)}
              disabled={cargandoTrabajadores || enviando || trabajadoresFiltrados.length === 0}
              required
            >
              {cargandoTrabajadores ? (
                <option value="">Cargando usuarios con rol trabajador...</option>
              ) : trabajadoresFiltrados.length === 0 ? (
                <option value="">No hay usuarios con rol trabajador disponibles</option>
              ) : (
                trabajadoresFiltrados.map((trabajador) => (
                  <option key={trabajador.id} value={trabajador.id}>
                    {trabajador.nombre} — {trabajador.email}
                  </option>
                ))
              )}
            </select>
          </div>

          {trabajadorSeleccionado && (
            <div className="tl-trabajador-resumen">
              <span>
                <strong>Trabajador:</strong> {trabajadorSeleccionado.nombre}
              </span>
              <span>
                <strong>Correo:</strong> {trabajadorSeleccionado.email}
              </span>
              <span>
                <strong>Cuenta:</strong>{' '}
                {trabajadorSeleccionado.is_active ? 'Activa' : 'Inactiva'}
              </span>
            </div>
          )}
        </div>
      ) : (
        trabajadorSeleccionado && (
          <div className="tl-conductor-bloque-usuario">
            <div className="tl-trabajador-resumen">
              <span>
                <strong>Trabajador asignado:</strong> {trabajadorSeleccionado.nombre}
              </span>
              <span>
                <strong>Correo:</strong> {trabajadorSeleccionado.email}
              </span>
            </div>
          </div>
        )
      )}

      <div className="tl-conductor-form-grid">
        <div className="tl-conductor-campo">
          <label htmlFor="tipo-documento">Tipo de documento *</label>
          <select
            id="tipo-documento"
            value={tipoDocumento}
            onChange={(e) => setTipoDocumento(e.target.value)}
            disabled={enviando}
            required
          >
            <option value="CC">Cédula de Ciudadanía (CC)</option>
            <option value="CE">Cédula de Extranjería (CE)</option>
            <option value="PEP">Permiso Especial (PEP)</option>
            <option value="PPT">Permiso Protección Temporal (PPT)</option>
          </select>
        </div>

        <div className="tl-conductor-campo">
          <label htmlFor="numero-documento">Número de documento *</label>
          <input
            id="numero-documento"
            type="text"
            minLength={5}
            maxLength={20}
            placeholder="Ej. 1087654321"
            value={numeroDocumento}
            onChange={(e) => setNumeroDocumento(e.target.value)}
            disabled={enviando}
            required
          />
        </div>

        <div className="tl-conductor-campo">
          <label htmlFor="numero-licencia">Número de licencia *</label>
          <input
            id="numero-licencia"
            type="text"
            minLength={5}
            maxLength={30}
            placeholder="Ej. LIC-987654"
            value={numeroLicencia}
            onChange={(e) => setNumeroLicencia(e.target.value)}
            disabled={enviando}
            required
          />
        </div>

        <div className="tl-conductor-campo">
          <label htmlFor="categoria-licencia">Categoría de licencia *</label>
          <select
            id="categoria-licencia"
            value={categoriaLicencia}
            onChange={(e) => setCategoriaLicencia(e.target.value)}
            disabled={enviando}
            required
          >
            <option value="B1">B1</option>
            <option value="B2">B2</option>
            <option value="C1">C1</option>
            <option value="C2">C2</option>
            <option value="C3">C3</option>
          </select>
        </div>

        <div className="tl-conductor-campo">
          <label htmlFor="fecha-vencimiento">Fecha de vencimiento de licencia *</label>
          <input
            id="fecha-vencimiento"
            type="date"
            value={fechaVencimientoLicencia}
            onChange={(e) => setFechaVencimientoLicencia(e.target.value)}
            disabled={enviando}
            required
          />
        </div>
      </div>

      <div className="tl-conductor-form-acciones">
        <button
          type="button"
          className="tl-btn-form-cancelar"
          onClick={onCancelar}
          disabled={enviando}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="tl-btn-form-guardar"
          disabled={enviando || cargandoTrabajadores || !usuarioId}
        >
          {enviando
            ? 'Guardando...'
            : modo === 'crear'
              ? 'Registrar Conductor'
              : 'Guardar Cambios'}
        </button>
      </div>
    </form>
  )
}
