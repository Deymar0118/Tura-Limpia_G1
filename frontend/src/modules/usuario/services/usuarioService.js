import { apiClient } from '../../../shared/api/apiClient'

export function listarUsuarios({ offset = 0, limit = 50, rol, signal } = {}) {
  if (rol) {
    return apiClient('/usuarios/por-rol', {
      query: { rol, offset, limit },
      signal,
    })
  }

  return apiClient('/usuarios', {
    query: { offset, limit },
    signal,
  })
}

export function asignarPerfilUsuario(payload, { signal } = {}) {
  return apiClient('/usuarios/perfil', {
    metodo: 'POST',
    body: payload,
    signal,
  })
}

export function desactivarPerfilUsuario(payload, { signal } = {}) {
  return apiClient('/usuarios/perfil/desactivar', {
    metodo: 'PATCH',
    body: payload,
    signal,
  })
}

export function cambiarEstadoUsuario(usuarioId, payload, { signal } = {}) {
  return apiClient(`/usuarios/${encodeURIComponent(usuarioId)}/estado`, {
    metodo: 'PATCH',
    body: payload,
    signal,
  })
}

export function obtenerMensajeUsuario(error) {
  if (!error) return 'Ocurrió un error inesperado'
  if (typeof error.detail === 'string') return error.detail
  if (Array.isArray(error.detail) && error.detail.length > 0) {
    return error.detail[0]?.msg || 'Datos inválidos'
  }
  if (error.status === 403) return 'No tienes permisos para realizar esta acción'
  if (error.status === 429) return 'Demasiadas solicitudes. Intenta de nuevo en un minuto'
  return error.message || 'Error al procesar la solicitud de usuario'
}
