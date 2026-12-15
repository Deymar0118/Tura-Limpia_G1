import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  CalendarClock,
  RefreshCw,
  Route,
  Truck,
  UserRound,
  UsersRound,
  Wrench,
  CircleCheck,
  Ban,
} from 'lucide-react'
import { getSession } from '../../../app/session'
import welcomeLandscape from '../../../shared/assets/Emblema ecológico costero con olas y palmeras.png'
import { cargarMetricasAdmin } from '../services/dashboardService'
import './AdminDashboardPage.css'

function AdminDashboardPage() {
  const sesion = getSession()

  const [metricas, setMetricas] = useState(null)
  const [cargandoMetricas, setCargandoMetricas] = useState(true)
  const [errorMetricas, setErrorMetricas] = useState(false)
  const [recarga, setRecarga] = useState(0)

  const nombreUsuario =
    sesion?.nombre || sesion?.nombre_usuario || 'Administrador'

  useEffect(() => {
    let activo = true

    cargarMetricasAdmin()
      .then((datos) => {
        if (!activo) return
        setErrorMetricas(false)
        setMetricas(datos)
      })
      .catch(() => {
        if (!activo) return
        setMetricas(null)
        setErrorMetricas(true)
      })
      .finally(() => {
        if (!activo) return
        setCargandoMetricas(false)
      })

    return () => {
      activo = false
    }
  }, [recarga])

  const handleRecargarMetricas = () => {
    setCargandoMetricas(true)
    setErrorMetricas(false)
    setRecarga((n) => n + 1)
  }

  // Muestra puntos suspensivos durante la carga y una raya si no hay dato.
  const valor = (dato) => {
    if (cargandoMetricas) return '...'
    if (errorMetricas || dato === undefined || dato === null) return '—'
    return dato
  }

  const programacionesHoy = metricas?.programacionesHoy
  const itemsHoy = programacionesHoy?.items ?? []

  const formatearFecha = (fecha) => {
    if (!fecha) return ''
    const [anio, mes, dia] = String(fecha).slice(0, 10).split('-').map(Number)
    return new Date(anio, mes - 1, dia).toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatearHora = (hora) => (hora ? String(hora).slice(0, 5) : '')

  const tonoEstado = (estado) => {
    const e = String(estado || '').toLowerCase()
    if (e.includes('cancel') || e.includes('suspend') || e.includes('inactiv')) return 'red'
    if (e.includes('curso') || e.includes('proceso')) return 'amber'
    if (e.includes('complet') || e.includes('finaliz') || e.includes('activ')) return 'green'
    if (e.includes('program')) return 'blue'
    return 'neutral'
  }

  const textoEstado = (estado) => {
    const t = String(estado || '—').replace(/_/g, ' ')
    return t.charAt(0).toUpperCase() + t.slice(1)
  }

  const secciones = [
    {
      id: 'usuarios',
      titulo: 'Usuarios',
      descripcion: 'Gestión de usuarios del sistema.',
      icon: UsersRound,
      color: 'blue',
      tarjetas: [
        { etiqueta: 'Total Usuarios', dato: metricas?.usuariosTotal, tag: 'Registrados', color: 'blue', icon: UsersRound },
        { etiqueta: 'Usuarios Activos', dato: metricas?.usuariosActivos, tag: 'Habilitados', color: 'green', icon: CircleCheck },
        { etiqueta: 'Usuarios Inactivos', dato: metricas?.usuariosInactivos, tag: 'Sin acceso', color: 'red', icon: Ban },
      ],
    },
    {
      id: 'vehiculos',
      titulo: 'Vehículos',
      descripcion: 'Estado y disponibilidad de la flota de recolección.',
      icon: Truck,
      color: 'green',
      tarjetas: [
        { etiqueta: 'Vehículos Totales', dato: metricas?.vehiculosTotal, tag: 'Registrados', color: 'amber', icon: Truck },
        { etiqueta: 'Vehículos Disponibles', dato: metricas?.vehiculosDisponibles, tag: 'Operativos', color: 'green', icon: Truck },
        { etiqueta: 'Vehículos en Mantenimiento', dato: metricas?.vehiculosMantenimiento, tag: 'En taller', color: 'red', icon: Wrench },
      ],
    },
    {
      id: 'conductores',
      titulo:
