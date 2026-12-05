import { apiClient } from '../../../shared/api/apiClient'

const BASE_URL = '/rutas'

export const ESTADOS_RUTA = Object.freeze({
  ACTIVA: 'activa',
  SUSPENDIDA: 'suspendida',
})

export function obtenerMensajeRuta(error) {
  if (Array.isArray(error?.detail)) {
    return error.detail.map((item) => item.msg || JSON.stringify(item)).join('. ')
  }

  return error?.detail || error?.message || 'Ocurrió un error al procesar la solicitud'
}

export function adaptarRuta(ruta) {
  return {
    ...ruta,
    identificador: ruta.id,
    is_active: ruta.estado === ESTADOS_RUTA.ACTIVA,
  }
}

export async function listarRutas({ estado, offset = 0, limit = 50 } = {}) {
  const safeOffset = Math.max(0, parseInt(offset, 10) || 0)
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 50))
  const data = await apiClient(BASE_URL, {
    metodo: 'GET',
    query: { estado, offset: safeOffset, limit: safeLimit },
  })

  return { ...data, items: (data?.items || []).map(adaptarRuta) }
}

export async function obtenerRuta(idRuta) {
  return adaptarRuta(await apiClient(`${BASE_URL}/${idRuta}`))
}

export async function registrarRuta(datos) {
  return adaptarRuta(await apiClient(BASE_URL, { metodo: 'POST', body: datos }))
}

export async function actualizarRuta(idRuta, datos) {
  return adaptarRuta(await apiClient(`${BASE_URL}/${idRuta}`, { metodo: 'PUT', body: datos }))
}

export async function cambiarEstadoRuta(idRuta, estado) {
  return adaptarRuta(await apiClient(`${BASE_URL}/${idRuta}/estado`, {
    metodo: 'PATCH',
    body: { estado },
  }))
}
