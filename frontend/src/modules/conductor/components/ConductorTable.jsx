import './ConductorTable.css'

function obtenerIniciales(nombre = '') {
  return nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() || '')
    .join('')
}

function formatearFechaCorta(fechaStr) {
  if (!fechaStr) return '—'
  const [anio, mes, dia] = String(fechaStr).split('T')[0].split('-')
  if (!anio || !mes || !dia) return fechaStr
  return `${dia}/${mes}/${anio}`
}

function estaLicenciaVencida(fechaStr) {
  if (!fechaStr) return false
  const hoy = new Date()
  hoy.setHours(0, 0, 0, 0)
  const vencimiento = new Date(`${String(fechaStr).split('T')[0]}T00:00:00`)
  return !Number.isNaN(vencimiento.getTime()) && vencimiento < hoy
}

export default function ConductorTable({
  conductores,
  cargando,
  procesandoId,
  onEditar,
  onCambiarEstado,
}) {
  if (cargando) {
    return (
      <div className="tl-conductores-vacio">
        <p>Cargando conductores...</p>
      </div>
    )
  }

  if (!conductores.length) {
    return (
      <div className="tl-conductores-vacio">
        <p>No se encontraron conductores con los filtros actuales.</p>
      </div>
    )
  }

  return (
    <div className="tl-conductores-card">
      <table className="tl-conductores-table">
        <thead>
          <tr>
            <th>Conductor</th>
            <th>Documento</th>
            <th>Licencia</th>
            <th>Vencimiento</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {conductores.map((conductor) => {
            const estaOcupado = procesandoId === conductor.id
            const vencida = estaLicenciaVencida(conductor.fecha_vencimiento_licencia)

            return (
              <tr
                key={conductor.id}
                className={!conductor.is_active ? 'tl-conductores-fila--inactiva' : ''}
              >
                <td>
                  <div className="tl-conductor-info">
                    <span className="tl-conductor-avatar" aria-hidden="true">
                      {obtenerIniciales(conductor.nombre)}
                    </span>
                    <div className="tl-conductor-textos">
                      <span className="tl-conductor-nombre">{conductor.nombre}</span>
                      <span className="tl-conductor-email">{conductor.email}</span>
                    </div>
                  </div>
                </td>

                <td className="tl-conductor-dato">
                  <strong>{conductor.tipo_documento || 'CC'}</strong> {conductor.numero_documento}
                </td>

                <td>
                  <div className="tl-licencia-grupo">
                    <span className="tl-licencia-num">{conductor.numero_licencia}</span>
                    <span className="tl-licencia-cat">Cat. {conductor.categoria_licencia}</span>
                  </div>
                </td>

                <td>
                  <span
                    className={`tl-vencimiento-texto ${
                      vencida ? 'tl-vencimiento-texto--vencida' : ''
                    }`}
                  >
                    {formatearFechaCorta(conductor.fecha_vencimiento_licencia)}
                    {vencida ? ' (Vencida)' : ''}
                  </span>
                </td>

                <td>
                  <span
                    className={`tl-estado-pill ${
                      conductor.is_active ? 'tl-estado-pill--activo' : 'tl-estado-pill--inactivo'
                    }`}
                  >
                    {conductor.is_active ? 'Activo' : 'Inactivo'}
                  </span>
                </td>

                <td>
                  <div className="tl-conductor-acciones">
                    <button
                      type="button"
                      className="tl-btn-editar"
                      disabled={estaOcupado || !conductor.is_active}
                      title={
                        !conductor.is_active
                          ? 'Activa el conductor para poder editarlo'
                          : 'Editar datos del conductor'
                      }
                      onClick={() => onEditar(conductor.id)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className={`tl-btn-estado ${
                        conductor.is_active
                          ? 'tl-btn-estado--desactivar'
                          : 'tl-btn-estado--activar'
                      }`}
                      disabled={estaOcupado}
                      onClick={() => onCambiarEstado(conductor)}
                    >
                      {estaOcupado
                        ? 'Actualizando...'
                        : conductor.is_active
                          ? 'Desactivar'
                          : 'Activar'}
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
