import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CLINICA } from '@/data/portal'
import { Atencion } from './Atencion'
import { Button } from '@/components/ui/button'
import { ConNombre } from '@/components/ui/tooltip'
import { IconoAccesibilidad, PanelAccesibilidad } from '@/components/accesibilidad/PanelAccesibilidad'

/** La imagen del original, animada, a la izquierda (sólo desde lg) y el formulario a la derecha. */
/** `arriba`: en el celular, contenido pegado arriba (tareas dentro del portal, como Switch patient). */
export function AuthLayout({ children, arriba }: { children: ReactNode; arriba?: boolean }) {
  const [accesibilidad, setAccesibilidad] = useState(false)
  return (
    <div className="flex min-h-svh bg-surface">
      <div className="relative hidden w-[46%] shrink-0 overflow-hidden bg-[linear-gradient(160deg,var(--color-info-subtle)_0%,var(--color-info-strong-bg)_100%)] lg:block">
        <span aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-dash-blue-glow/15 blur-3xl motion-safe:animate-[login-deriva-lenta_16s_ease-in-out_infinite_alternate]" />
        <Atencion />
      </div>
      <div className={cn('relative flex min-w-0 flex-1 items-center justify-center overflow-y-auto px-6 py-10', arriba && 'max-md:items-start max-md:pt-4')}>
        {/* Antes de entrar también: quien necesita la letra grande la necesita para escribir su mail (portal.md, 4g). */}
        <span className="absolute top-4 right-4">
          <ConNombre nombre="Accessibility" side="left">
            <Button variant="secondary" size="lg" iconOnly aria-label="Accessibility" aria-haspopup="dialog" onClick={() => setAccesibilidad(true)}><IconoAccesibilidad /></Button>
          </ConNombre>
        </span>
        <PanelAccesibilidad open={accesibilidad} onClose={() => setAccesibilidad(false)} />
        <div className="flex w-full max-w-[392px] flex-col">
          {children}
          <p className="mt-12 text-center text-[11px] tracking-wide text-ink-faint uppercase">© 2026 All rights reserved | Confidentally</p>
        </div>
      </div>
    </div>
  )
}

/** Marca de la clínica, título y bajada: arriba de cada formulario de acceso. */
export function AuthHeader({ title, detail, icon, ok }: { title: string; detail: string; icon?: ReactNode; ok?: boolean }) {
  return (
    <>
      <span className={cn('flex size-14 items-center justify-center rounded-full text-lg font-semibold text-white', ok ? 'bg-dash-ok-fg shadow-[0_12px_28px_rgb(26_128_77/0.28)]' : 'bg-dash-blue shadow-[0_12px_28px_rgb(29_86_188/0.28)]')}>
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
      <span className={cn('flex h-10 items-center gap-2.5 rounded-md border bg-surface px-3 shadow-xs transition-colors focus-within:border-dash-blue has-disabled:bg-surface-muted has-disabled:text-ink-muted', error !== undefined ? 'border-dash-bad-fg' : 'border-line')}>
        <Icon className="size-4 shrink-0 text-ink-faint" />
        <input aria-invalid={error !== undefined} className="min-w-0 flex-1 bg-transparent text-[13px] placeholder:text-ink-faint focus:outline-none" {...props} />
        {adorno}
      </span>
      {error && <span role="alert" className="text-[11px] text-dash-bad-fg">{error}</span>}
    </label>
  )
}
