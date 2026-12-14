import { COLUMNA, Card, SectionHeader } from '@/components/portal/piezas'
import { CabeceraPaciente, InfoBlock, datosDe } from '@/components/portal/paciente'
import { usePortal } from '@/data/store'

/* Celular: Patient information, desde la fila de la pestaña Patient (portal.md, "Celular (12)"). */
export default function PatientInfo() {
  const { paciente } = usePortal()
  const { general, contacto } = datosDe(paciente)
  return (
    <div className={`${COLUMNA} flex flex-col gap-5`}>
      <SectionHeader title="Patient information" />
      <Card className="p-4">
        <CabeceraPaciente />
        <InfoBlock title="General" items={general} />
        <InfoBlock title="Contact" items={contacto} />
      </Card>
    </div>
  )
}
