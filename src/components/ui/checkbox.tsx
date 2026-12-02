import { useState } from 'react'
import { cn } from '@/lib/utils'

/* Casilla del sistema: cuadrada, azul cuando está marcada. La misma que usa
   la tabla de Unassigned en Treatment Plan. */
export function Checkbox({
  on, onChange, label, className, disabled,
}: {
  on: boolean
  onChange: (v: boolean) => void
  label: string
  className?: string
  disabled?: boolean
}) {
  /* El tilde se dibuja sólo cuando la tocan, no cuando la tabla aparece ya marcada (README, movimiento). */
  const [tocada, setTocada] = useState(false)
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => { setTocada(true); onChange(!on) }}
      className={cn(
        'flex size-4 shrink-0 items-center justify-center rounded border transition-[color,background-color,border-color,scale] duration-(--duracion-rapida) ease-fluido active:scale-90',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue',
        'disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-muted disabled:text-ink-faint',
        on ? 'border-dash-blue bg-dash-blue text-white' : 'border-line-strong bg-surface hover:border-ink-faint',
        className,
      )}
    >
      {on && (
        <svg viewBox="0 0 24 24" aria-hidden className="size-3" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" pathLength={1} className={cn('[stroke-dasharray:1]', tocada && 'motion-safe:animate-[tilde-dibuja_var(--duracion-media)_var(--ease-fluido)_both]')} />
        </svg>
      )}
    </button>
  )
}
