import ProgramacionesSection from '../components/ProgramacionesSection'
import './TurnosProgramacionPage.css'

export default function TurnosProgramacionPage() {
  return <main className="turnos-programacion-page"><header className="turnos-programacion-hero"><div><span className="programacion-eyebrow">Módulo operativo</span><h1>Turnos y Programación</h1><p>Organiza la asignación de rutas y recursos para la operación de Tura Limpia.</p></div><div className="turnos-programacion-calendar" aria-hidden="true">▦</div></header><section className="turnos-standby"><div><span className="programacion-eyebrow">Integración pendiente</span><h2>Gestión de turnos</h2><p>Este espacio está reservado para el componente de gestión de turnos del equipo responsable.</p></div><span className="standby-badge">Próximamente</span></section><ProgramacionesSection /></main>
}
