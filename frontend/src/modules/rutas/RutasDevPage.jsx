import { useState } from 'react'
import RutasPage from './pages/RutasPage'

const RUTAS_TEMPORALES = [
  {
    id: 'TEMP-RUTA-001',
    nombre: '[Temporal] Ruta Centro',
    is_active: true,
  },
  {
    id: 'TEMP-RUTA-002',
    nombre: '[Temporal] Ruta Industrial',
    is_active: true,
  },
  {
    id: 'TEMP-RUTA-003',
    nombre: '[Temporal] Ruta Suspendida',
    is_active: false,
  },
]

export default function RutasDevPage() {
  const [rutasTemporales, setRutasTemporales] = useState(RUTAS_TEMPORALES)

  const actualizarRutaTemporal = (ruta, cambios) => {
    setRutasTemporales((rutas) =>
      rutas.map((actual) => (actual.id === ruta.id ? { ...actual, ...cambios } : actual)),
    )
  }

  const cambiarEstadoTemporal = (ruta, isActive) => {
    setRutasTemporales((rutas) =>
      rutas.map((actual) =>
        actual.id === ruta.id ? { ...actual, is_active: isActive } : actual,
      ),
    )
  }

  return (
    <RutasPage
      initialRutas={rutasTemporales}
      onActualizar={actualizarRutaTemporal}
      onCambiarEstado={cambiarEstadoTemporal}
    />
  )
}
