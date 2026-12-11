import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, SectionHeader } from '@/components/portal/piezas'
import { CabeceraPaciente, HistoriaClinica, InfoBlock, datosDe } from '@/components/portal/paciente'
import { usePortal } from '@/data/store'

/* Celular: More es la información del paciente con la historia clínica de siempre (portal.md, "Celular (9)"). */
export default function More() {
  const navigate = useNavigate()
  const { paciente, salir } = usePortal()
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
      <Button variant="secondary" className="h-10" onClick={() => { salir(); navigate('/login') }}><LogOut /> Log out</Button>
    </div>
  )
}
