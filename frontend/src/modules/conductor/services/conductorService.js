import { apiClient } from '../../../shared/api/apiClient'
import { listarUsuarios } from '../../usuario/services/usuarioService'

export function listarConductores({ offset = 0, limit = 20, signal } = {}) {
  return apiClient('/conductores', {
    query: { offset, limit },
    signal,
  })
}

export function obtenerConductorPorId(conductorId, { signal } = {}) {
  return apiClient(`/conductores/${encodeURIComponent(conductorId)}`, {
    signal,
  })
}

export function registrarConductor(payload, { signal } = {}) {
  return apiClient('/conductores', {
    metodo: 'POST',
    body: payload,
    signal,
  })
}

export function actualizarConductor(conductorId, payload, { signal } = {}) {
  return apiClient(`/conductores/${encodeURIComponent(conductorId)}`, {
    metodo: 'PUT',
    body: payload,
    signal,
  })
}

export function cambiarEstadoConductor(conductorId, payload, { signal } = {}) {
  return apiClient(`/conductores/${encodeURIComponent(conductorId)}/estado`, {
    metodo: 'PATCH',
    body: payload,
    signal,
  })
}

export async function listarTrabajadoresDisponibles({ signal } = {}) {
  const data = await listarUsuarios({
    rol: 'trabajador',
    offset: 0,
    limit: 200,
    signal,
  })
  return data?.items || []
}

export function obtenerMensajeConductor(error) {
  if (!error) return 'Ocurrió un error inesperado'

  if (Array.isArray(error.detail) && error.detail.length > 0) {
    const msg = error.detail[0]?.msg || ''
    if (msg.startsWith('Input should be')) {
      return 'Uno de los campos seleccionados no tiene un valor válido.'
    }
    return msg || 'Revisa los datos del formulario de conductor.'
  }

  if (typeof error.detail === 'string') {
    if (error.detail.startsWith('Input should be')) {
      return 'Uno de los campos seleccionados no tiene un valor válido.'
    }
    return error.detail
  }

  if (error.status === 403) return 'No tienes permisos para gestionar conductores.'
  if (error.status === 404) return 'No se encontró el conductor o usuario solicitado.'
  if (error.status === 409) {
    return 'Conflicto: el usuario está inactivo, ya es conductor o el documento/licencia ya está registrado.'
  }
  if (error.status === 429) return 'Límite de solicitudes excedido. Espera un momento.'
  return error.message || 'Error al procesar la operación de conductor.'
}
