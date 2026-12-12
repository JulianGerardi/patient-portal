import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Calendar, ChevronDown, ChevronRight, Languages, Mail, MapPin, Phone, PersonStanding, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, ICONO_DATO, ROTULO_DATO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { ClinicalPopover } from '@/components/patients/ClinicalPopover'
import { Card } from '@/components/portal/piezas'
import { ICONO_CATEGORIA, type Categoria } from '@/data/clinicalItems'
import { usePortal } from '@/data/store'
import { CLINICA, CUENTA } from '@/data/portal'

/** General y Contact: el InfoBlock del PatientSidePanel de red-clone, sin lápiz (el paciente sólo consulta). */
export function InfoBlock({ title, items }: { title: string; items: { icon: LucideIcon; label: string; value: string }[] }) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between border-b border-line pb-1.5">
        <span className="text-[13px] font-semibold text-ink">{title}</span>
      </div>
      <dl className="mt-3 flex flex-col gap-3">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className={cn(ROTULO_DATO, 'flex items-center gap-2')}><Icon className={ICONO_DATO} /> {label}</dt>
            <dd className="mt-0.5 text-[13px] break-words text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export const datosDe = (paciente: ReturnType<typeof usePortal>['paciente']) => ({
  general: [
    { icon: PersonStanding, label: 'Gender', value: paciente.genero },
    { icon: Calendar, label: 'DOB', value: paciente.nacimiento },
    { icon: Languages, label: 'Language', value: paciente.idioma },
  ],
  contacto: [
    { icon: Phone, label: 'Phone', value: paciente.telefono },
    { icon: Mail, label: 'Email address', value: paciente.email },
    { icon: MapPin, label: 'Address', value: paciente.direccion },
  ],
})

/* Patient information: la misma cabecera que el panel del paciente de escritorio (portal.md, "Celular (11)"). */
export function CabeceraPaciente() {
  const { paciente } = usePortal()
  return (
    <div className="flex flex-col items-center gap-1.5 text-center">
      <Avatar initials={inicialesDe(paciente.nombre)} size={62} />
      <p className="text-lg font-bold break-words text-ink">{paciente.nombre}</p>
      <Pill tone="success">Active</Pill>
      <p className="text-[11px] text-ink-muted">{paciente.edad} years · {paciente.numero}</p>
    </div>
  )
}

export const CLINICAL: Categoria[] = ['Medication', 'Past surgery and hospitalization', 'Medical conditions', 'Allergies']

/** La historia clínica de siempre: cuatro cards que cuelgan el ClinicalPopover; la misma en el Overview y en More. */
export function HistoriaClinica({ className }: { className?: string }) {
  const { historia } = usePortal()
  const [open, setOpen] = useState<{ label: Categoria; rect: DOMRect } | null>(null)
  return (
    <div className={cn('grid gap-4 lg:grid-cols-2', className)}>
      {CLINICAL.map((label) => {
        const Icon = ICONO_CATEGORIA[label]
        const activa = open?.label === label
        return (
          <Card key={label} className={cn('min-w-0', activa && TARJETA_SELECCIONADA)}>
            <button
              type="button"
              onClick={(e) => {
                const rect = (e.currentTarget.closest('div') as HTMLElement).getBoundingClientRect()
                setOpen((o) => (o?.label === label ? null : { label, rect }))
              }}
              aria-expanded={activa}
              className="flex min-h-12 w-full items-center gap-2.5 px-4 py-2"
            >
              <span className={cn(CAJA_ICONO, 'size-8')}><Icon className="size-4" /></span>
              <span className="truncate text-[13px] font-semibold text-ink">{label}</span>
              <Globo n={historia[label].length} texto={['item on record', 'items on record']} sinTooltip className="-ml-1.5 text-[13px]" />
              <ChevronDown className={cn('ml-auto size-4 shrink-0 text-ink-muted transition-transform', activa && 'rotate-180')} />
            </button>
          </Card>
        )
      })}
      {open && <ClinicalPopover title={open.label} anchor={open.rect} items={historia[open.label]} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** Celular, arriba del Home: saludo a quien entró y la tarjeta del paciente montada sobre la banda (portal.md, "Celular (5)"). */
export function SaludoPaciente() {
  const navigate = useNavigate()
  const { paciente, pacientes } = usePortal()
  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 md:hidden">
      <div className="bg-dash-blue px-4 pt-3 pb-12 sm:px-6">
        <p className="text-[22px] leading-tight font-bold text-white">Hi, {CUENTA.nombre.split(' ')[0]}!</p>
        {paciente.relacion !== 'Self' && <p className="mt-1 text-[13px] text-white/85">You&apos;re viewing {paciente.nombre.split(' ')[0]}&apos;s portal.</p>}
      </div>
      <section aria-label="Patient" className="mx-4 -mt-9 rounded-xl bg-dash-blue-active p-4 text-white shadow-[0_8px_20px_-8px_rgb(0_0_0/0.45)] sm:mx-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold tracking-wide uppercase opacity-85">{paciente.nombre}</p>
            <p className="mt-1 text-[20px] font-semibold tracking-[0.08em] tabular-nums">{paciente.numero}</p>
          </div>
          <span className="shrink-0 text-right text-[11px] leading-tight font-semibold opacity-90">{CLINICA.nombre}</span>
        </div>
        <div className="mt-3 flex items-center gap-4 text-[12px] font-semibold">
          <button type="button" onClick={() => navigate('/more/patient')} className="inline-flex min-h-6 items-center gap-0.5 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-white">
            View details<ChevronRight className="size-3.5" aria-hidden />
          </button>
          {pacientes.length > 1 && (
            <button type="button" onClick={() => navigate('/select-patient', { state: { cambiar: true } })} className="ml-auto inline-flex min-h-6 items-center underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-white">
              Switch patient
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
