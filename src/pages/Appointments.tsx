import { useState } from 'react'
import { CalendarDays, Phone } from 'lucide-react'
import { Tabs } from '@/components/ui/tabs'
import { Alert } from '@/components/ui/alert'
import { EmptyState } from '@/components/ui/empty-state'
import { AppointmentCard, Card, SectionHeader } from '@/components/portal/piezas'
import { useAccionesTurno } from '@/components/portal/acciones'
import { usePortal } from '@/data/store'
import { CLINICA, HOY } from '@/data/portal'

export default function Appointments() {
  const { turnos } = usePortal()
  const acciones = useAccionesTurno()
  const [tab, setTab] = useState<'Upcoming' | 'Past'>('Upcoming')
  const proximos = turnos.filter((t) => t.fecha >= HOY).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const pasados = turnos.filter((t) => t.fecha < HOY).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const lista = tab === 'Upcoming' ? proximos : pasados
  const sinConfirmar = proximos.filter((t) => t.estado === 'Unconfirmed').length

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Appointments" detail="Confirm your upcoming visits or let us know if you can't make it." />
      {sinConfirmar > 0 && tab === 'Upcoming' && (
        <Alert tone="warning" title={`${sinConfirmar} ${sinConfirmar === 1 ? 'appointment needs' : 'appointments need'} your confirmation`}>
          Confirm so we can keep your time reserved.
        </Alert>
      )}
      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs size="sm" aria-label="Appointments" tabs={[{ value: 'Upcoming', count: proximos.length }, { value: 'Past', count: pasados.length }] as const} value={tab} onChange={setTab} />
          <a href={`tel:${CLINICA.telefono}`} className="flex items-center gap-1.5 text-xs font-semibold text-dash-blue hover:underline">
            <Phone className="size-3.5" /> Need another time? {CLINICA.telefono}
          </a>
        </div>
        {lista.length === 0 ? (
          <EmptyState icon={CalendarDays} title={tab === 'Upcoming' ? 'No upcoming appointments' : 'No past appointments'} detail={tab === 'Upcoming' ? 'Call the clinic to book your next visit.' : 'Your visit history will show up here.'} />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {lista.map((t) => <AppointmentCard key={t.id} turno={t} acciones={acciones.botones(t)} />)}
          </div>
        )}
      </Card>
      {acciones.dialogo}
    </div>
  )
}
