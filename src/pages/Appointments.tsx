import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CalendarDays, History } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ANCHO_PAGINA } from '@/lib/estilos'
import { Tabs } from '@/components/ui/tabs'
import { EmptyState } from '@/components/ui/empty-state'
import { BotonesTurno, CancelarTurno, LlamarClinica, TONO_TURNO, TurnoAgenda } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { HOY, type Turno } from '@/data/portal'

/* Celular: los turnos a pantalla completa con Upcoming / Past, como "Mis turnos" de OSDE (portal.md, "Celular (6)").
   Sin "pedir turno": el original no lo tiene. Waitlist fuera, como en el Overview (CON-3491). */
export default function Appointments() {
  const navigate = useNavigate()
  const { turnos } = usePortal()
  const [tab, setTab] = useState<'Upcoming' | 'Past'>('Upcoming')
  const [cancelar, setCancelar] = useState<Turno | null>(null)
  const validos = turnos.filter((t) => t.estado !== 'Waitlist')
  const proximos = validos.filter((t) => t.fecha >= HOY).sort((a, b) => a.fecha.localeCompare(b.fecha))
  const pasados = validos.filter((t) => t.fecha < HOY).sort((a, b) => b.fecha.localeCompare(a.fecha))
  const lista = tab === 'Upcoming' ? proximos : pasados
  return (
    <div className={cn(ANCHO_PAGINA, 'flex max-w-2xl flex-col')}>
      <header className="sticky top-0 z-20 flex flex-col gap-3 border-b border-line-soft bg-page-background px-4 pt-3 pb-3">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Back" onClick={() => (history.length > 1 ? navigate(-1) : navigate('/'))}
            className="-ml-1 flex size-10 items-center justify-center rounded-md text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-dash-blue">
            <ArrowLeft className="size-5" />
          </button>
          <h1 className="text-[20px] font-bold text-ink">Appointments</h1>
        </div>
        <Tabs aria-label="Appointments" fullWidth value={tab} onChange={setTab}
          tabs={[{ value: 'Upcoming', count: proximos.length }, { value: 'Past', count: pasados.length }]} />
      </header>
      <div role="tabpanel" aria-label={tab} className="flex flex-col gap-2 px-4 py-4">
        {lista.length === 0 ? (
          <>
            <EmptyState icon={tab === 'Upcoming' ? CalendarDays : History}
              title={tab === 'Upcoming' ? 'No upcoming appointments' : 'No past appointments'}
              detail={tab === 'Upcoming' ? 'Need a visit? Call the clinic and they\'ll book it for you.' : 'Your past visits will show up here.'} className={tab === 'Upcoming' ? 'pt-12 pb-4' : 'py-12'} />
            {tab === 'Upcoming' && <LlamarClinica />}
          </>
        ) : lista.map((t) => (
          <TurnoAgenda key={t.id} t={t} tono={TONO_TURNO[t.estado]} acciones={tab === 'Upcoming' && <BotonesTurno t={t} onCancelar={setCancelar} />} />
        ))}
      </div>
      <CancelarTurno t={cancelar} onClose={() => setCancelar(null)} />
    </div>
  )
}
