import { apiClient } from '../../../shared/api/apiClient'

const BASE_URL = '/programaciones'

export function obtenerMensajeProgramacion(error) {
  if (Array.isArray(error?.detail)) {
    return error.detail.map((item) => item.msg || JSON.stringify(item)).join('. ')
  }
  if (error?.status === 401) return 'Tu sesión expiró. Inicia sesión nuevamente.'
  if (error?.status === 403) return 'No tienes permisos para realizar esta operación.'
  if (error?.status === 409) return error.detail || 'Existe un conflicto de disponibilidad con la programación seleccionada.'
  return error?.detail || error?.message || 'Ocurrió un error al procesar la solicitud.'
}

export function listarProgramaciones(params = {}, options = {}) {
  return apiClient(BASE_URL, { query: params, signal: options.signal })
}

export function registrarProgramacion(datos, options = {}) {
  return apiClient(BASE_URL, { metodo: 'POST', body: datos, signal: options.signal })
}

export function actualizarProgramacion(id, datos, options = {}) {
  return apiClient(`${BASE_URL}/${encodeURIComponent(id)}`, { metodo: 'PUT', body: datos, signal: options.signal })
}

export function cambiarEstadoProgramacion(id, estado, options = {}) {
  return apiClient(`${BASE_URL}/${encodeURIComponent(id)}/estado`, {
    metodo: 'PATCH', body: { estado }, signal: options.signal,
  })
}

export function listarTurnosActivos(options = {}) {
  return apiClient('/turnos/estado', {
    query: { is_activo: true, offset: 0, limit: 200 }, signal: options.signal,
  })
}

export function listarRutasActivas(options = {}) {
  return apiClient('/rutas', { query: { estado: 'activa', offset: 0, limit: 50 }, signal: options.signal })
}

export function listarVehiculosDisponibles(options = {}) {
  return apiClient('/vehiculos/', { query: { offset: 0, limit: 100 }, signal: options.signal })
}

export function listarConductoresDisponibles(options = {}) {
  return apiClient('/conductores', { query: { offset: 0, limit: 200 }, signal: options.signal })
}
