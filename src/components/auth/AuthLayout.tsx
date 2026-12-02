import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CalendarCheck, ClipboardList, FileSignature } from 'lucide-react'
import { cn } from '@/lib/utils'
import { TarjetaAviso } from '@/components/ui/toaster'
import { AppointmentCard, DocumentRow, PanelHeader } from '@/components/portal/piezas'
import { CLINICA, DOCUMENTOS, TURNOS } from '@/data/portal'

/* El login nuevo de red-clone (login.md) contado desde el paciente: tres slides con un aviso cada uno. */
const PITCH = [
  { lead: 'Your next visit,', acento: 'one tap away.', nota: 'See every appointment and confirm it without calling the front desk.' },
  { lead: 'Sign your forms', acento: 'from home.', nota: 'Consents and clinical notes arrive here, ready to review and sign.' },
  { lead: 'Your treatment,', acento: 'clearly explained.', nota: 'Compare the options your dentist presented and decide with the costs in view.' },
]
const AVISOS = ['Appointment confirmed · Dec 9, 10:00 AM', 'Informed consent signed', 'Treatment option accepted · Implant and crown']
const RITMO = 3800

function Vista({ slide }: { slide: number }) {
  return (
    <div className="relative min-h-[400px] w-full flex-1">
      <div
        inert
        aria-hidden
        className="absolute top-1/2 left-1/2 flex w-[440px] -translate-1/2 scale-[0.82] flex-col gap-3 rounded-xl bg-surface/70 p-3 shadow-[0_24px_60px_rgb(29_86_188/0.12)] ring-1 ring-line-soft xl:scale-95 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]"
      >
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-panel">
          <PanelHeader icon={CalendarCheck} title="Appointments" />
          <AppointmentCard turno={TURNOS[0]} />
        </div>
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-panel">
          <PanelHeader icon={FileSignature} title="Documents to sign" />
          <DocumentRow doc={DOCUMENTOS[0]} />
          <DocumentRow doc={DOCUMENTOS[1]} />
        </div>
        <div className="flex flex-col gap-3 rounded-lg bg-surface p-4 shadow-panel">
          <PanelHeader icon={ClipboardList} title="Questionnaires" />
        </div>
      </div>
      <div key={slide} style={{ animationDuration: `${RITMO}ms` }} className="absolute top-[calc(50%+150px)] left-1/2 flex w-full max-w-[420px] -translate-x-1/2 justify-center px-3 motion-safe:animate-[login-aviso-ciclo_linear_both]">
        <TarjetaAviso tipo="ok" mensaje={AVISOS[slide]} />
      </div>
    </div>
  )
}

/** Panel de color con los slides a la izquierda (sólo desde lg) y el formulario a la derecha. */
export function AuthLayout({ children }: { children: ReactNode }) {
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setSlide((s) => (s + 1) % PITCH.length), RITMO)
    return () => clearInterval(id)
  }, [slide])

  return (
    <div className="flex min-h-svh bg-surface">
      <div className="relative hidden w-[46%] shrink-0 flex-col items-center overflow-hidden bg-[linear-gradient(160deg,var(--color-info-subtle)_0%,var(--color-info-strong-bg)_100%)] px-10 py-12 lg:flex">
        <span aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-dash-blue-glow/15 blur-3xl motion-safe:animate-[login-deriva-lenta_16s_ease-in-out_infinite_alternate]" />
        <div className="relative h-[150px] w-full max-w-[420px] shrink-0 text-center">
          {PITCH.map((p, i) => (
            <div key={p.lead} className={cn('absolute inset-0 transition-[opacity,transform] duration-300 ease-out', i === slide ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
              <p className="text-[32px] leading-[1.15] font-bold text-ink">
                {p.lead}
                <br />
                <span className="text-dash-blue">{p.acento}</span>
              </p>
              <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">{p.nota}</p>
            </div>
          ))}
        </div>
        <Vista slide={slide} />
        <div className="relative mt-4 flex shrink-0 items-center gap-1.5">
          {PITCH.map((p, i) => (
            <button key={p.lead} type="button" onClick={() => setSlide(i)} aria-label={`Show ${p.acento}`} className="relative h-1 w-10 overflow-hidden rounded-full bg-dash-blue/15">
              <span
                key={slide}
                style={i === slide ? { animationDuration: `${RITMO}ms` } : undefined}
                className={cn('absolute inset-y-0 left-0 bg-dash-blue', i < slide ? 'w-full' : i === slide ? 'w-full motion-safe:animate-[login-barra_linear_both]' : 'w-0')}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 items-center justify-center overflow-y-auto px-6 py-10">
        <div className="flex w-full max-w-[392px] flex-col">
          {children}
          <p className="mt-12 text-center text-[11px] tracking-wide text-ink-faint uppercase">© 2026 All rights reserved | Confidentally</p>
        </div>
      </div>
    </div>
  )
}

/** Marca de la clínica, título y bajada: arriba de cada formulario de acceso. */
export function AuthHeader({ title, detail, icon }: { title: string; detail: string; icon?: ReactNode }) {
  return (
    <>
      <span className="flex size-14 items-center justify-center rounded-full bg-dash-blue text-lg font-semibold text-white shadow-[0_12px_28px_rgb(29_86_188/0.28)]">
        {icon ?? CLINICA.iniciales}
      </span>
      <h1 className="mt-5 text-[26px] leading-tight font-bold text-ink">{title}</h1>
      <p className="mt-1 text-[13px] text-ink-muted">{detail}</p>
    </>
  )
}

export function BackToLogin() {
  return (
    <Link to="/login" className="mt-6 inline-flex items-center gap-2 self-center text-[13px] text-ink-muted hover:text-ink">
      <ArrowLeft className="size-4" /> Back to login
    </Link>
  )
}

/** El campo de los formularios de acceso, igual al del login de red-clone: ícono, input y un adorno opcional. */
export function AuthField({ label, icon: Icon, error, adorno, required = true, className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & {
  label: ReactNode
  icon: typeof ArrowLeft
  error?: string
  adorno?: ReactNode
}) {
  return (
    <label className={cn('mt-5 flex flex-col gap-2', className)}>
      <span className="flex items-center justify-between gap-3 text-xs font-medium text-ink">
        {typeof label === 'string' ? <span>{label}{required && <span className="text-required">*</span>}</span> : label}
      </span>
      <span className={cn('flex h-10 items-center gap-2.5 rounded-md border bg-surface px-3 shadow-xs transition-colors focus-within:border-dash-blue', error ? 'border-dash-bad-fg' : 'border-line')}>
        <Icon className="size-4 shrink-0 text-ink-faint" />
        <input aria-invalid={!!error} className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-ink-faint focus:outline-none" {...props} />
        {adorno}
      </span>
      {error && <span role="alert" className="text-[11px] text-dash-bad-fg">{error}</span>}
    </label>
  )
}
