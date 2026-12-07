import { apiClient } from '../../../shared/api/apiClient'

const BASE_URL = '/rutas'
const BARRIOS_URL = '/barrios'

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
  const puntosOrdenados = Array.isArray(ruta?.puntos)
    ? [...ruta.puntos].sort((a, b) => Number(a.orden) - Number(b.orden))
    : []

  const barriosDerivados = []
  const vistos = new Set()
  for (const punto of puntosOrdenados) {
    if (punto.barrio && !vistos.has(String(punto.barrio.id))) {
      vistos.add(String(punto.barrio.id))
      barriosDerivados.push(punto.barrio)
    }
  }

  return {
    ...ruta,
    identificador: ruta.id,
    is_active: ruta.estado === ESTADOS_RUTA.ACTIVA,
    puntos: puntosOrdenados,
    barrios: Array.isArray(ruta?.barrios) && ruta.barrios.length > 0
      ? ruta.barrios
      : barriosDerivados,
  }
}

export const LIMITE_PAGINACION_RUTAS = 50

export async function listarRutas({ estado, offset = 0, limit = LIMITE_PAGINACION_RUTAS } = {}) {
  const safeOffset = Math.max(0, parseInt(offset, 10) || 0)
  const safeLimit = Math.min(LIMITE_PAGINACION_RUTAS, Math.max(1, parseInt(limit, 10) || LIMITE_PAGINACION_RUTAS))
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

export async function listarBarrios({ offset = 0, limit = LIMITE_PAGINACION_RUTAS } = {}) {
  const safeOffset = Math.max(0, parseInt(offset, 10) || 0)
  const safeLimit = Math.min(LIMITE_PAGINACION_RUTAS, Math.max(1, parseInt(limit, 10) || LIMITE_PAGINACION_RUTAS))
  const data = await apiClient(BARRIOS_URL, {
    metodo: 'GET',
    query: {
      offset: safeOffset,
      limit: safeLimit,
    },
  })

  return {
    items: data?.items || [],
    total: data?.total ?? (data?.items?.length || 0),
    has_next: Boolean(data?.has_next),
  }
}

export async function listarBarriosActivos({ offset = 0, limit = LIMITE_PAGINACION_RUTAS } = {}) {
  const safeLimit = Math.min(LIMITE_PAGINACION_RUTAS, Math.max(1, parseInt(limit, 10) || LIMITE_PAGINACION_RUTAS))
  const data = await listarBarrios({ offset, limit: safeLimit })
  return (data.items || []).filter((barrio) => barrio.is_active !== false)
}

export async function registrarBarrio(datos) {
  return apiClient(BARRIOS_URL, { metodo: 'POST', body: datos })
}

export async function actualizarBarrio(barrioId, datos) {
  return apiClient(`${BARRIOS_URL}/${barrioId}`, { metodo: 'PUT', body: datos })
}

export async function cambiarEstadoBarrio(barrioId, isActive) {
  return apiClient(`${BARRIOS_URL}/${barrioId}/estado`, {
    metodo: 'PATCH',
    body: { is_active: Boolean(isActive) },
  })
}