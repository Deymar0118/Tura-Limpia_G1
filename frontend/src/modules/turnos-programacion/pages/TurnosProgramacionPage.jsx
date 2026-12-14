
import ProgramacionesSection from '../components/ProgramacionesSection'
import TurnosSection from '../components/TurnosSection'
import turnosProgramacionImage from '../../../shared/assets/turnos-programacion.png'
import './TurnosProgramacionPage.css'

export default function TurnosProgramacionPage() {
  return (
    <main className="turnos-programacion-page">
      <header className="turnos-programacion-hero">
        <div className="turnos-programacion-welcome-text">
          <span className="programacion-eyebrow">
            Módulo operativo
          </span>

          <h1>Turnos y Programación</h1>

          <p>
            Organiza la asignación de rutas y recursos para la operación
            de Tura Limpia.
          </p>
        </div>

        <img
          className="turnos-programacion-landscape"
          src={turnosProgramacionImage}
          alt=""
          aria-hidden="true"
        />
      </header>

      <TurnosSection />

      <ProgramacionesSection />
    </main>
  )
}
