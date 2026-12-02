import { useLayoutEffect, useReducer, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CapaActiva, Deslizador, useHoverFluido, type Etiqueta } from '@/lib/movimiento'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Globo } from '@/components/ui/globo'

/* Tabs de la app: un control segmentado -caja gris con la pestaña activa en
   azul-, el mismo que ya usaban a mano Ledger, Billing, Account, Employees,
   Consents, Scheduling y el panel del paciente. Ver Components / Navigation / Tabs.

   Por qué así:
   - Segmentado y no subrayado: las pestañas de la app cambian vistas de un
     mismo bloque (Transactions / Patient Payment, Patient / Guarantor View),
     no páginas; la caja las agrupa y dice que son opciones de lo mismo.
   - Activa con el dibujo de lo seleccionado (celeste, borde y texto azul), el
     mismo de los filtros aplicados y las cards abiertas (README, 2026-11-28).
   - Una sola línea: si no entran, la tira se desliza de costado en vez de
     partirse en dos renglones, que cambiaría el orden en que se leen.
   - Teclado: flechas, Inicio y Fin mueven entre pestañas; sólo la activa
     recibe Tab (patrón WAI-ARIA de tabs).
   - `alerta` marca con un punto rojo la pestaña donde quedó algo por corregir (Edit Patient: el guardado revisa las tres
     secciones y señala la que falla; patients.md, 2026-10-22). */

export type TabItem<T extends string> =
  | T
  | {
      value: T
      label?: ReactNode
      /** Cantidad que acompaña al nombre: "Waiting List (3)". */
      count?: number
      icon?: LucideIcon
      disabled?: boolean
      /** Algo de esta pestaña necesita atención (un campo con error en otra sección): punto rojo y aviso para el lector. */
      alerta?: boolean
      className?: string
    }

/* La activa no pinta su fondo: lo pinta CapaActiva, que viaja de una a otra con el texto blanco recortado a su forma, y el
   hover es otro fondo que sigue al puntero (lib/movimiento). */
const PESTANA = 'relative flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent font-medium whitespace-nowrap transition-colors duration-(--duracion-media) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue'
const TIRA = 'relative flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-surface-slate p-1'

function useFondos(tira: React.RefObject<HTMLElement | null>, todos: string, item: string, activa: string, clave: unknown, etiquetas: Etiqueta[]) {
  const hover = useHoverFluido(tira, item, 'x')
  /* sobreActiva mira el DOM: al cambiar de pestaña se vuelve a calcular cuando la nueva ya está marcada. */
  const [, recalcular] = useReducer((x: number) => x + 1, 0)
  useLayoutEffect(recalcular, [clave])
  const sobreActiva = hover.estado.visible && !!hover.resaltado.current?.matches(activa)
  return {
    handlers: hover.handlers,
    /* Sobre la activa el blanco del hover se va de una: si se apagara de a poco asomaría al lado del azul que llega. */
    fondos: <Deslizador estado={{ ...hover.estado, visible: hover.estado.visible && !sobreActiva }} className={cn('rounded-md bg-surface', sobreActiva && 'transition-none')} />,
    /* Va después de las pestañas para pintarse encima. */
    blanco: (
      <CapaActiva
        todos={todos} activa={activa} clave={clave}
        etiquetas={etiquetas.map((e) => ({ ...e, className: cn('gap-1.5 font-medium text-white', e.className) }))}
        className={sobreActiva ? 'bg-dash-blue-hover' : 'bg-dash-blue'}
      />
    ),
  }
}

const TAMANO = {
  sm: 'h-7 px-2.5 text-xs [&_svg]:size-3.5',
  md: 'h-8 px-3 text-xs [&_svg]:size-3.5',
} as const

export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  size = 'md',
  fullWidth,
  className,
  'aria-label': ariaLabel,
}: {
  tabs: readonly TabItem<T>[]
  value: T
  onChange: (v: T) => void
  /** md 32px (pantallas) · sm 28px (dentro de paneles y cards). */
  size?: keyof typeof TAMANO
  /** Ocupa todo el ancho y reparte las pestañas por igual (paneles angostos). */
  fullWidth?: boolean
  className?: string
  'aria-label'?: string
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const tira = useRef<HTMLDivElement>(null)
  const items = tabs.map((t) => (typeof t === 'string' ? { value: t } : t)) as Exclude<TabItem<T>, T>[]
  const contenido = (t: (typeof items)[number], activa: boolean) => {
    const Icono = t.icon
    return (
      <>
        {Icono && <Icono aria-hidden />}
        {t.label ?? t.value}
        {t.count !== undefined && <Globo n={t.count} texto={['item', 'items']} invertido={activa} sinTooltip />}
        {t.alerta && <span aria-hidden className={cn('size-1.5 shrink-0 rounded-full', activa ? 'bg-surface ring-2 ring-field-error' : 'bg-field-error')} />}
      </>
    )
  }
  const { handlers, fondos, blanco } = useFondos(
    tira, '[role="tab"]', '[role="tab"]:not(:disabled)', '[aria-selected="true"]', value,
    items.map((t) => ({ contenido: contenido(t, true), className: cn(TAMANO[size], t.className) })),
  )
  const habilitados = items.map((t, i) => (t.disabled ? -1 : i)).filter((i) => i >= 0)

  const mover = (desde: number, paso: number | 'inicio' | 'fin') => {
    const pos = habilitados.indexOf(desde)
    const destino =
      paso === 'inicio' ? habilitados[0]
      : paso === 'fin' ? habilitados[habilitados.length - 1]
      : habilitados[(pos + paso + habilitados.length) % habilitados.length]
    if (destino === undefined) return
    onChange(items[destino]!.value)
    refs.current[destino]?.focus()
  }

  return (
    <div
      ref={tira}
      role="tablist"
      aria-label={ariaLabel}
      {...handlers}
      className={cn(TIRA, fullWidth ? 'w-full' : 'w-fit', className)}
    >
      {fondos}
      {items.map((t, i) => {
        const activa = t.value === value
        return (
          <button
            key={t.value}
            ref={(el) => { refs.current[i] = el }}
            type="button"
            role="tab"
            aria-selected={activa}
            /* El lector oye "All (9)": el contador es sólo el dibujo. */
            aria-label={t.count && typeof (t.label ?? t.value) === 'string' ? `${t.label ?? t.value} (${t.count})` : undefined}
            tabIndex={activa ? 0 : -1}
            disabled={t.disabled}
            onClick={() => onChange(t.value)}
            onKeyDown={(e) => {
              const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? 'inicio' : e.key === 'End' ? 'fin' : null
              if (paso === null) return
              e.preventDefault()
              mover(i, paso)
            }}
            className={cn(
              PESTANA,
              'disabled:cursor-not-allowed disabled:opacity-40',
              TAMANO[size],
              fullWidth && 'flex-1',
              'text-ink-slate hover:text-ink-soft',
              t.className,
            )}
          >
            {contenido(t, false)}
            {t.alerta && <span className="sr-only">has errors</span>}
          </button>
        )
      })}
      {blanco}
    </div>
  )
}

/* El mismo control, pero cada opción es una pantalla: links con aria-current, no role=tab. Así respeta el aviso de cambios
   sin guardar (useAvisoSalida frena links) y se puede abrir en otra pestaña. Billing: Fee schedules · Carriers · Coverage
   tables (settings-billing.md, 2026-11-26). */
export function TabLinks({ items, actual, size = 'md', className, 'aria-label': ariaLabel }: {
  items: readonly { to: string; label: string }[]
  /** El `to` de la pantalla actual. */
  actual?: string
  size?: keyof typeof TAMANO
  className?: string
  'aria-label'?: string
}) {
  const tira = useRef<HTMLElement>(null)
  const { handlers, fondos, blanco } = useFondos(tira, 'a', 'a', '[aria-current="page"]', actual,
    items.map((t) => ({ contenido: t.label, className: TAMANO[size] })))
  return (
    <nav ref={tira} aria-label={ariaLabel} {...handlers} className={cn(TIRA, 'w-fit', className)}>
      {fondos}
      {items.map((t) => {
        const activa = t.to === actual
        return (
          <Link
            key={t.to}
            to={t.to}
            aria-current={activa ? 'page' : undefined}
            className={cn(PESTANA, TAMANO[size], 'text-ink-slate hover:text-ink-soft')}
          >
            {t.label}
          </Link>
        )
      })}
      {blanco}
    </nav>
  )
}
