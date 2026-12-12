import { Card, SectionHeader } from '@/components/portal/piezas'
import { CabeceraPaciente, HistoriaClinica, InfoBlock, datosDe } from '@/components/portal/paciente'
import { usePortal } from '@/data/store'

/* Celular: Patient information, desde la fila de la pestaña Patient (portal.md, "Celular (12)"). */
export default function PatientInfo() {
  const { paciente } = usePortal()
  const { general, contacto } = datosDe(paciente)
  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Patient information" />
      <Card className="p-4">
        <CabeceraPaciente />
        <InfoBlock title="General" items={general} />
        <InfoBlock title="Contact" items={contacto} />
      </Card>
      <section aria-labelledby="historia" className="flex flex-col gap-3">
        <h2 id="historia" className="px-1 text-[15px] font-bold text-ink">Medical history</h2>
        <HistoriaClinica />
      </section>
    </div>
  )
}
