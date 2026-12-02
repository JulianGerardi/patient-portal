import { cn } from '@/lib/utils'

/* El círculo de una opción única (radio): 16 px, borde gris y punto azul de 8 px al elegirla. Es sólo el dibujo: la fila
   que lo contiene lleva role="radio" y aria-checked (README, "Globos y hovers", 2026-11-28). */
export function RadioMark({ on, className }: { on: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      data-slot="radio-mark"
      className={cn(
        'flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
        on ? 'border-dash-blue' : 'border-ink-faint',
        className,
      )}
    >
      {on && <span className="size-2 rounded-full bg-dash-blue" />}
    </span>
  )
}
