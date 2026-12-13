import ProgramacionesSection from '../components/ProgramacionesSection'
import TurnosSection from '../components/TurnosSection'
import './TurnosProgramacionPage.css'

export default function TurnosProgramacionPage() {
  return (
    <main className="turnos-programacion-page">
      <header className="turnos-programacion-hero">
        <div>
          <span className="programacion-eyebrow">Módulo operativo</span>
          <h1>Turnos y Programación</h1>
          <p>Organiza la asignación de rutas y recursos para la operación de Tura Limpia.</p>
        </div>
        <div className="turnos-programacion-calendar" aria-hidden="true">
          ▦
        </div>
      </header>

      <TurnosSection />

      <ProgramacionesSection />
    </main>
  )
}
