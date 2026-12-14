import { apiClient } from '../../../shared/api/apiClient'

const BASE_URL = '/turnos'

export const ESTADOS_TURNO = Object.freeze({
  ACTIVO: 'activo',
  INACTIVO: 'inactivo',
})

/**
 * Extrae y formatea un mensaje de error legible desde FastAPI/Pydantic.
 */
export function obtenerMensajeTurno(error) {
  if (Array.isArray(error?.detail)) {
    return error.detail.map((item) => item.msg || JSON.stringify(item)).join('. ')
  }
  if (error?.status === 401) return 'Tu sesión expiró. Inicia sesión nuevamente.'
  if (error?.status === 403) return 'No tienes permisos para gestionar turnos.'
  return error?.detail || error?.message || 'Ocurrió un error al procesar el turno.'
}

/**
 * Formatea una cadena de hora ("HH:MM:SS" o "HH:MM") a "HH:MM".
 */
export function formatearHora(horaTexto) {
  if (!horaTexto) return ''
  return String(horaTexto).slice(0, 5)
}

/**
 * Lista turnos con soporte opcional de filtro por estado ('activo' | 'inactivo') o is_activo.
 */
export function listarTurnos(
  { estado, is_activo, offset = 0, limit = 50 } = {},
  options = {},
) {
  const safeOffset = Math.max(0, parseInt(offset, 10) || 0)
  const safeLimit = Math.min(200, Math.max(1, parseInt(limit, 10) || 50))
  const query = { offset: safeOffset, limit: safeLimit }

  if (estado) query.estado = estado
  if (typeof is_activo === 'boolean') query.is_activo = is_activo

  return apiClient(BASE_URL, {
    metodo: 'GET',
    query,
    signal: options.signal,
  })
}

/**
 * Registra un nuevo turno operativo.
 */
export function registrarTurno(datos, options = {}) {
  return apiClient(BASE_URL, {
    metodo: 'POST',
    body: datos,
    signal: options.signal,
  })
}

/**
 * Actualiza los campos modificados de un turno existente.
 */
export function actualizarTurno(turnoId, datos, options = {}) {
  return apiClient(`${BASE_URL}/${encodeURIComponent(turnoId)}`, {
    metodo: 'PUT',
    body: datos,
    signal: options.signal,
  })
}

/**
 * Activa o desactiva administrativamente un turno sin eliminarlo.
 */
export function cambiarEstadoTurno(turnoId, isActive, options = {}) {
  return apiClient(`${BASE_URL}/${encodeURIComponent(turnoId)}/estado`, {
    metodo: 'PATCH',
    body: { is_active: Boolean(isActive) },
    signal: options.signal,
  })
}
