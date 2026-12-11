import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { EmptyState } from '@/components/ui/empty-state'
import { Card, SectionHeader } from '@/components/portal/piezas'
import { InfoBlock, datosDe } from '@/components/portal/paciente'
import { usePortal } from '@/data/store'
import { ICONO_CATEGORIA, type Categoria, type ClinicalItem } from '@/data/clinicalItems'

/* Celular: More es sólo la información del paciente, con su historia clínica (portal.md, "Celular (8)"). */
const CATEGORIAS: { c: Categoria; corto: string }[] = [
  { c: 'Medication', corto: 'Medication' },
  { c: 'Allergies', corto: 'Allergies' },
  { c: 'Medical conditions', corto: 'Conditions' },
  { c: 'Past surgery and hospitalization', corto: 'Surgeries' },
]
const TONO: Record<ClinicalItem['status'], 'info' | 'success'> = { Prescribed: 'info', Completed: 'success' }

/** La historia clínica: cuatro tarjetas para elegir la categoría y la lista abajo, en vez de un popover por categoría. */
function Historia() {
  const { historia } = usePortal()
  const [cat, setCat] = useState<Categoria>('Medication')
  const items = historia[cat]
  return (
    <section aria-labelledby="historia" className="flex flex-col gap-3">
      <h2 id="historia" className="px-1 text-[15px] font-bold text-ink">Medical history</h2>
      <div className="grid grid-cols-2 gap-2">
        {CATEGORIAS.map(({ c, corto }) => {
          const Icon = ICONO_CATEGORIA[c]
          const on = c === cat
          return (
            <button key={c} type="button" aria-pressed={on} aria-controls="historia-lista" onClick={() => setCat(c)}
              className={cn('flex min-h-14 items-center gap-2.5 rounded-lg border bg-surface px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue',
                on ? 'border-dash-blue bg-dash-count-bg' : 'border-line hover:bg-surface-muted')}>
              <span className={cn(CAJA_ICONO, 'size-8 shrink-0', on && 'bg-dash-blue text-white')}><Icon className="size-4" aria-hidden /></span>
              <span className="min-w-0 flex-1 text-[13px] leading-tight font-semibold text-ink">{corto}</span>
              <Globo n={historia[c].length} texto={['item', 'items']} sinTooltip />
            </button>
          )
        })}
      </div>
      <Card className="overflow-hidden">
        <div id="historia-lista" role="region" aria-label={cat} aria-live="polite">
          {items.length === 0 ? (
            <EmptyState title="Nothing recorded" detail="Your dentist has not recorded anything yet." className="py-8" />
          ) : (
            <ul className="divide-y divide-line-soft">
              {items.map((it) => (
                <li key={it.id} className="flex flex-col gap-1 px-4 py-3">
                  <span className="flex items-start gap-2">
                    <span className="min-w-0 flex-1 text-[14px] font-semibold break-words text-ink">{it.name}</span>
                    <Pill tone={TONO[it.status]} size="sm" className="shrink-0">{it.status}</Pill>
                  </span>
                  {it.detail && <span className="text-[12px] text-ink-muted">{it.detail}</span>}
                  <span className="text-[11px] text-ink-faint">Since {it.since}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </section>
  )
}

export default function More() {
  const navigate = useNavigate()
  const { paciente, salir } = usePortal()
  const { general, contacto } = datosDe(paciente)
  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Patient information" />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <Avatar initials={inicialesDe(paciente.nombre)} size={56} />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p className="truncate text-lg font-bold text-ink">{paciente.nombre}</p>
            <Pill tone="success">Active</Pill>
            <p className="text-[11px] text-ink-muted">{paciente.edad} years · {paciente.numero}</p>
          </div>
        </div>
        <InfoBlock title="General" items={general} />
        <InfoBlock title="Contact" items={contacto} />
      </Card>
      <Historia />
      <Button variant="secondary" className="h-10" onClick={() => { salir(); navigate('/login') }}><LogOut /> Log out</Button>
    </div>
  )
}
