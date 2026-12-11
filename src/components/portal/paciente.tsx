import { useNavigate } from 'react-router-dom'
import { Calendar, ChevronRight, Languages, LogOut, Mail, MapPin, Phone, PersonStanding, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ICONO_DATO, ROTULO_DATO } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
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

/** Celular: el paciente (lo del panel izquierdo) y Log out (portal.md, "Celular (2)"). */
export function PacienteDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { paciente, salir } = usePortal()
  const { general, contacto } = datosDe(paciente)
  return (
    <Drawer open={open} onClose={onClose} title="Patient information"
      footer={<Button variant="secondary" onClick={() => { salir(); navigate('/login') }}><LogOut /> Log out</Button>}>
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
    </Drawer>
  )
}

/** Celular, arriba del Home: saludo a quien entró y la tarjeta del paciente montada sobre la banda (portal.md, "Celular (5)"). */
export function SaludoPaciente({ onVer }: { onVer: () => void }) {
  const navigate = useNavigate()
  const { paciente, pacientes } = usePortal()
  return (
    <div className="-mx-4 -mt-6 sm:-mx-6 md:hidden">
      <div className="bg-dash-blue px-4 pt-5 pb-12 sm:px-6">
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
          <button type="button" onClick={onVer} className="inline-flex min-h-6 items-center gap-0.5 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-white">
            View details<ChevronRight className="size-3.5" aria-hidden />
          </button>
          {pacientes.length > 1 && (
            <button type="button" onClick={() => navigate('/select-patient')} className="ml-auto inline-flex min-h-6 items-center underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-white">
              Switch patient
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
