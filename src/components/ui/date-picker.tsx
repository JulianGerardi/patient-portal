import { useState, type ReactNode } from 'react'
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, type LucideIcon } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { formatMDY } from '@/lib/fecha'

/* Trigger: mismo tratamiento que el resto de los inputs de la app
   (h-8, radio 6, borde `line`, sombra sutil, 13px). El Figma lo trae con
   borde azul permanente, pero acá el azul se reserva para el estado activo,
   como en el search y el selector de locación.
   Dos looks: `field` en formularios (dd-mm-aaaa, como el Figma, y el foco de
   los demás campos) y `toolbar` en una barra (Dashboard): "Feb 28, 2026",
   medium y el mismo campo que el Date filter de Notifications.
   El popover es el de Radix (devuelve el foco, no se sale de la pantalla) y
   el calendario, `MonthCalendar`, es el mismo del Date filter: celdas de 36,
   el elegido con `bg-primary`, hoy en azul y negrita. Ver
   design-reference/figma/modulos/dashboard.md (2026-10-12). */

export const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

export const formatDMY = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`

export { formatMDY }

/** "Feb 28, 2026": la fecha para leer en una barra, como un título. */
export const formatLargo = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

const dia = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const primeroDelMes = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1)

/* El campo de fecha, compartido con DateFilter para que no se separen. */
export const fechaTriggerClasses = (variant: 'field' | 'toolbar') => cn(
  'flex items-center gap-2 rounded-md border border-line bg-surface px-3 text-[13px] whitespace-nowrap text-ink shadow-xs transition-colors data-[state=open]:border-dash-blue disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4 [&_svg]:shrink-0',
  variant === 'field'
    ? 'h-8 focus:outline-none focus-visible:border-dash-blue'
    : 'h-8 font-medium hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue',
)

/** Las partes del campo de fecha, como el selector del Dashboard (DateNav): calendario azul, la fecha y ⌄ al final.
    Lo usan DatePicker, el DateField vacío de los formularios y el turno de cada visita de Treatment plan (dashboard.md / clinical-mode.md, 2026-12-02). */
export function PartesFecha({ texto, abierto, seleccionado, icono: Icono = Calendar, sinFlecha }: {
  texto: ReactNode; abierto?: boolean; seleccionado?: boolean
  /** Otro calendario (CalendarX2 en "No appointment"). */
  icono?: LucideIcon
  /** Sin ⌄: el botón no abre nada. */
  sinFlecha?: boolean
}) {
  return (
    <>
      <Icono aria-hidden className={seleccionado ? 'text-white' : 'text-dash-blue'} />
      <span className="min-w-0 flex-1 truncate text-left">{texto}</span>
      {!sinFlecha && <ChevronDown aria-hidden className={cn('size-3.5! transition-transform', seleccionado ? 'text-white' : 'text-ink-muted', abierto && 'rotate-180')} />}
    </>
  )
}

/** El popover del calendario: el de Radix, a 12px del borde de la pantalla. */
export const POPOVER_FECHA = 'w-auto max-w-[calc(100vw-24px)] p-3'

/* Un mes, con su navegación: lo usan DatePicker (un día) y DateFilter (un día o un rango). */
export function MonthCalendar({
  month, onMonthChange, from, to, onPick, onHover, marked = [], min, max, yearNav,
}: {
  month: Date
  onMonthChange: (m: Date) => void
  /** Lo elegido: un día (from = to) o un rango, los dos extremos incluidos. */
  from?: Date | null
  to?: Date | null
  onPick: (d: Date) => void
  /** El día bajo el mouse o el foco: DateFilter muestra el rango antes del segundo clic. */
  onHover?: (d: Date | null) => void
  /** Días con contenido: se marcan con un punto. */
  marked?: Date[]
  /** Primer día que se puede elegir: los de antes, deshabilitados, y sin flecha a los meses que pasaron. */
  min?: Date
  /** Último día que se puede elegir: los de después, deshabilitados, y sin flecha a los meses que vienen. */
  max?: Date
  /** Saltos de año (‹‹ ››): sin ellos una fecha de nacimiento queda a cientos de clics. */
  yearNav?: boolean
}) {
  const tope = max && dia(max)
  const mover = (n: number) => onMonthChange(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const celdas = Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 + i - month.getDay()))
  const hayDespues = (n: number) => !tope || new Date(month.getFullYear(), month.getMonth() + n, 1) <= tope
  const piso = min && dia(min)
  const hayAntes = (n: number) => !piso || new Date(month.getFullYear(), month.getMonth() - n + 1, 0) >= piso

  return (
    <div className="flex flex-col">
      <div className="relative flex h-7 items-center justify-center">
        <div className="absolute left-0 flex gap-1">
          {yearNav && <NavBtn onClick={() => mover(-12)} label="Previous year" hidden={!hayAntes(12)}><ChevronsLeft className="size-4" /></NavBtn>}
          <NavBtn onClick={() => mover(-1)} label="Previous month" hidden={!hayAntes(1)}><ChevronLeft className="size-4" /></NavBtn>
        </div>
        <span className="flex items-center gap-1 text-sm font-medium">
          <span aria-live="polite">{MONTHS[month.getMonth()]}</span>
          <AnioEditable month={month} onMonthChange={onMonthChange} tope={tope} />
        </span>
        <div className="absolute right-0 flex gap-1">
          <NavBtn onClick={() => mover(1)} label="Next month" hidden={!hayDespues(1)}><ChevronRight className="size-4" /></NavBtn>
          {yearNav && <NavBtn onClick={() => mover(12)} label="Next year" hidden={!hayDespues(12)}><ChevronsRight className="size-4" /></NavBtn>}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[repeat(7,36px)]" onMouseLeave={() => onHover?.(null)}>
        {DAYS.map((d) => (
          <span key={d} className="flex size-9 items-center justify-center text-[0.8rem] text-muted-foreground">{d}</span>
        ))}
        {celdas.map((d) => {
          const despues = (!!tope && d > tope) || (!!piso && d < piso)
          const extremo = !!from && !!to && (sameDay(d, from) || sameDay(d, to))
          const medio = !!from && !!to && !extremo && d > dia(from) && d < dia(to)
          /* Con rango, la franja sigue por detrás de los extremos hasta su mitad: una sola banda de punta a punta. */
          const media = !!from && !!to && !sameDay(from, to) && extremo ? (sameDay(d, from) ? 'right' : 'left') : null
          const fuera = d.getMonth() !== month.getMonth()
          return (
            <button
              key={d.toISOString()}
              type="button"
              disabled={despues}
              aria-pressed={extremo || medio}
              aria-label={d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              onClick={() => onPick(d)}
              onMouseEnter={() => onHover?.(d)}
              onFocus={() => onHover?.(d)}
              className={cn(
                'relative flex size-9 items-center justify-center rounded-md text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue disabled:cursor-not-allowed disabled:opacity-40',
                extremo ? (media ? 'text-primary-foreground' : 'bg-primary text-primary-foreground')
                  : medio ? 'rounded-none bg-accent text-accent-foreground' : 'hover:bg-surface-muted',
                'duration-(--duracion-rapida)',
                media === 'right' && 'rounded-none bg-[linear-gradient(to_right,transparent_50%,var(--color-accent)_50%)]',
                media === 'left' && 'rounded-none bg-[linear-gradient(to_left,transparent_50%,var(--color-accent)_50%)]',
                !extremo && sameDay(d, new Date()) && 'font-semibold text-dash-blue',
                !extremo && !medio && fuera && 'text-muted-foreground opacity-50',
              )}
            >
              {media && <span aria-hidden className="absolute inset-0 rounded-md bg-primary" />}
              <span className="relative">{d.getDate()}</span>
              {!extremo && !despues && marked.some((m) => sameDay(m, d)) && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-primary" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* El año del encabezado se escribe: saltar a 1985 con flechas son decenas de clics (Julián, 2026-11-04; patients.md).
   Aplica con 4 dígitos; ↑/↓ suman o restan uno; si queda vacío o fuera de rango, vuelve al que estaba. Con `max`, no
   pasa de ese mes. */
export function AnioEditable({ month, onMonthChange, tope }: { month: Date; onMonthChange: (m: Date) => void; tope?: Date }) {
  const anio = month.getFullYear()
  const [texto, setTexto] = useState(String(anio))
  const [previo, setPrevio] = useState(anio)
  if (anio !== previo) { setPrevio(anio); setTexto(String(anio)) }

  const ir = (a: number) => {
    if (a < 1900 || a > 2100) return false
    const destino = new Date(a, month.getMonth(), 1)
    onMonthChange(tope && destino > tope ? primeroDelMes(tope) : destino)
    return true
  }
  return (
    <input
      aria-label="Year"
      inputMode="numeric"
      maxLength={4}
      value={texto}
      onChange={(e) => {
        const t = e.target.value.replace(/\D/g, '').slice(0, 4)
        setTexto(t)
        if (t.length === 4) ir(Number(t))
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); ir(anio + (e.key === 'ArrowUp' ? 1 : -1)) }
        if (e.key === 'Enter') { e.preventDefault(); if (!(texto.length === 4 && ir(Number(texto)))) setTexto(String(anio)) }
      }}
      onBlur={() => setTexto(String(anio))}
      onFocus={(e) => e.target.select()}
      className="w-[52px] rounded-md border border-transparent px-1.5 py-0.5 text-center text-sm font-medium tabular-nums hover:border-line focus:border-dash-blue focus:outline-none"
    />
  )
}

export function DatePicker({
  value,
  onChange,
  /** Días con contenido: se marcan con un punto. */
  marked = [],
  placeholder = 'Pick a date',
  className,
  error,
  variant = 'field',
  min,
  max,
  disabled,
  label,
}: {
  value: Date | null
  onChange: (d: Date) => void
  marked?: Date[]
  /** Días fuera de [min, max] deshabilitados: Expiration date de una prescripción, de mañana a seis meses (CON-2230). */
  min?: Date
  max?: Date
  disabled?: boolean
  /** Nombre para lectores de pantalla cuando el rótulo no es un <label> del campo. */
  label?: string
  placeholder?: string
  /** Para usarlo como campo de formulario: h-9, ancho completo. */
  className?: string
  error?: boolean
  /** field: formulario, dd-mm-aaaa · toolbar: barra de una pantalla, "Feb 28, 2026". */
  variant?: 'field' | 'toolbar'
}) {
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(() => primeroDelMes(value ?? new Date()))
  /* Al abrir, el mes del día elegido (pudo cambiar desde afuera, como con Today en el Dashboard). */
  const abrir = (v: boolean) => {
    if (v) setMonth(primeroDelMes(value ?? new Date()))
    setOpen(v)
  }

  return (
    <Popover open={open} onOpenChange={abrir}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-invalid={error || undefined}
          aria-label={label ? `${label}: ${value ? formatMDY(value) : placeholder}` : undefined}
          disabled={disabled}
          className={cn(
            fechaTriggerClasses(variant),
            !value && 'text-ink-faint',
            error && 'border-field-error focus-visible:border-field-error data-[state=open]:border-field-error',
            className,
          )}
        >
          <PartesFecha texto={value ? (variant === 'toolbar' ? formatLargo(value) : formatMDY(value)) : placeholder} abierto={open} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" collisionPadding={12} aria-label="Select date" className={POPOVER_FECHA}>
        <MonthCalendar
          month={month}
          onMonthChange={setMonth}
          from={value}
          to={value}
          marked={marked}
          min={min}
          max={max}
          yearNav
          onPick={(d) => {
            onChange(d)
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

/* Botón de navegación del Calendar de shadcn: fantasma con borde, medio
   apagado hasta el hover. Escondido (sin mover a los demás) cuando no hay
   adonde ir. */
export function NavBtn({
  onClick, label, children, hidden,
}: {
  onClick: () => void
  label: string
  children: ReactNode
  hidden?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
      className={cn(
        'border-input hover:bg-surface-muted hover:text-ink inline-flex size-7 items-center justify-center rounded-md border bg-transparent p-0 opacity-50 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-dash-blue',
        hidden && 'invisible',
      )}
    >
      {children}
    </button>
  )
}
