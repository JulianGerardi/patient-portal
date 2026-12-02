import { useState } from 'react'
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { MonthCalendar, POPOVER_FECHA, formatLargo, primeroDelMes, sameDay } from '@/components/ui/date-picker'
import { cn } from '@/lib/utils'

/* La navegación de fecha de una pantalla (Dashboard y Scheduling): un solo bloque con ‹ Today › y, separado por una
   línea, el período que se ve con el calendario para ir a una fecha. El Dashboard usa un día; Scheduling, el período de
   su vista (Day, Week o Month). Distribución del prototipo "Date navigation" de Julián con el estilo de la app: alto de
   32 como los botones `md`, borde `line`, sombra sutil y el calendario del DatePicker (dashboard.md, 2026-11-24). */

export type PeriodoFecha = 'day' | 'week' | 'month'

const NOMBRE: Record<PeriodoFecha, string> = { day: 'day', week: 'week', month: 'month' }

const inicioSemana = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay())
const sumar = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
const corta = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

/** "Feb 28, 2026" · "May 29 – Jun 4, 2022" · "May 2022". */
export function etiquetaPeriodo(d: Date, periodo: PeriodoFecha) {
  if (periodo === 'day') return formatLargo(d)
  if (periodo === 'month') return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const a = inicioSemana(d)
  const b = sumar(a, 6)
  if (a.getFullYear() !== b.getFullYear()) return `${corta(a)}, ${a.getFullYear()} – ${corta(b)}, ${b.getFullYear()}`
  return `${corta(a)} – ${a.getMonth() === b.getMonth() ? b.getDate() : corta(b)}, ${b.getFullYear()}`
}

/** "Nov 20 – 26, 2026" · "Nov 28 – Dec 3, 2026": un rango elegido en el calendario. */
export function etiquetaRango(a: Date, b: Date) {
  if (sameDay(a, b)) return formatLargo(a)
  if (a.getFullYear() !== b.getFullYear()) return `${corta(a)}, ${a.getFullYear()} – ${corta(b)}, ${b.getFullYear()}`
  return `${corta(a)} – ${a.getMonth() === b.getMonth() ? b.getDate() : corta(b)}, ${b.getFullYear()}`
}

const diasEntre = (a: Date, b: Date) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime() - new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()) / 864e5)

/** Un período para atrás o para adelante. El mes conserva el día (el 31 pasa al último del mes que no lo tiene). */
export function moverPeriodo(d: Date, periodo: PeriodoFecha, paso: 1 | -1) {
  if (periodo === 'day') return sumar(d, paso)
  if (periodo === 'week') return sumar(d, 7 * paso)
  const ultimo = new Date(d.getFullYear(), d.getMonth() + paso + 1, 0).getDate()
  return new Date(d.getFullYear(), d.getMonth() + paso, Math.min(d.getDate(), ultimo))
}

const BOTON = 'flex items-center justify-center text-ink transition-colors hover:bg-surface-muted focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dash-blue disabled:pointer-events-none disabled:text-ink-faint'

export function DateNav({ value, onChange, periodo = 'day', hoy = new Date(), marked, tour, className, vacio, onClear, label = 'Date navigation', rango, hasta: fin }: {
  /** Nombre del bloque para el lector de pantalla; como filtro, dice qué fecha filtra ("Filter lab orders by expiration date"). */
  label?: string
  /** `null`: sin fecha elegida (sólo con `vacio`): la pantalla no filtra por fecha. */
  value: Date | null
  /** Con `rango`, el segundo argumento es el último día del rango (si se eligió uno). */
  onChange: (d: Date, hasta?: Date) => void
  /** Cuánto se mueve con las flechas y qué dice el campo. */
  periodo?: PeriodoFecha
  /** El día al que vuelve Today (Scheduling usa el de su demo). */
  hoy?: Date
  /** Días con contenido: un punto en el calendario. */
  marked?: Date[]
  /** Paso del recorrido guiado (Help). */
  tour?: string
  className?: string
  /** Lo que dice sin fecha elegida ("All dates"): el filtro de una tabla, que también muestra todo. */
  vacio?: string
  /** Saca la fecha: con una elegida aparece la ✕ al final del bloque. */
  onClear?: () => void
  /** Filtro por día que también acepta un rango: dos clics en el calendario (notifications.md, 2026-12-02). */
  rango?: boolean
  /** Con `rango`: el último día del rango elegido; vacío o igual a `value`, un solo día. */
  hasta?: Date | null
}) {
  const [abierto, setAbierto] = useState(false)
  const [ancla, setAncla] = useState<Date | null>(null)
  const [sobre, setSobre] = useState<Date | null>(null)
  const conRango = !!rango && !!value && !!fin && !sameDay(value, fin)
  const largo = conRango ? diasEntre(value!, fin!) + 1 : 0
  /* Sin fecha, las flechas y el calendario parten de hoy. */
  const base = value ?? hoy
  const [mes, setMes] = useState(() => primeroDelMes(base))
  const abrir = (v: boolean) => {
    if (v) setMes(primeroDelMes(conRango ? fin! : base))
    setAncla(null)
    setAbierto(v)
  }
  /* Con rango: el primer clic filtra ese día y espera el segundo, que cierra el rango. */
  const elegir = (d: Date) => {
    if (!rango) { onChange(d); setAbierto(false); return }
    if (!ancla) { setAncla(d); onChange(d); return }
    setAncla(null)
    if (d < ancla) onChange(d, ancla)
    else onChange(ancla, d)
    setAbierto(false)
  }
  /* Las flechas corren el rango entero, sin cambiar cuántos días tiene. */
  const mover = (paso: 1 | -1) => conRango ? onChange(sumar(value!, largo * paso), sumar(fin!, largo * paso)) : onChange(moverPeriodo(base, periodo, paso))
  const nombreFlecha = conRango ? `${largo} days` : NOMBRE[periodo]
  /* En la semana, el calendario marca los siete días que se ven. */
  const desde = ancla ? (sobre && sobre < ancla ? sobre : ancla) : !value ? null : periodo === 'week' ? inicioSemana(value) : value
  const hasta = ancla ? (sobre && sobre > ancla ? sobre : ancla) : !desde ? null : conRango ? fin : periodo === 'week' ? sumar(desde, 6) : desde
  /* Hoy está en lo que se ve: el mismo día, la misma semana o el mismo mes. */
  const enHoy = !!value && !conRango && (periodo === 'day' ? sameDay(value, hoy)
    : periodo === 'week' ? sameDay(inicioSemana(value), inicioSemana(hoy))
    : value.getFullYear() === hoy.getFullYear() && value.getMonth() === hoy.getMonth())

  return (
    <div
      role="group"
      aria-label={label}
      data-tour={tour}
      className={cn(
        'inline-flex h-8 shrink-0 items-stretch overflow-hidden rounded-md border text-[13px] shadow-xs transition-colors',
        /* En hoy, todo el bloque queda seleccionado como un filtro aplicado: azul pleno y texto blanco (README, 2026-11-28). */
        enHoy ? 'border-dash-blue bg-dash-blue [&_button]:text-white [&_button:hover]:bg-dash-blue-hover' : 'border-line bg-surface',
        className,
      )}
    >
      <button type="button" aria-label={`Previous ${nombreFlecha}`} onClick={() => mover(-1)} className={cn(BOTON, 'w-8')}>
        <ChevronLeft className="size-4" />
      </button>
      {/* Today dice si se está viendo hoy (dashboard.md, 2026-11-26). */}
      <button type="button" aria-pressed={enHoy} onClick={() => onChange(hoy)} className={cn(BOTON, 'px-2 font-medium')}>
        Today
      </button>
      <button type="button" aria-label={`Next ${nombreFlecha}`} onClick={() => mover(1)} className={cn(BOTON, 'w-8')}>
        <ChevronRight className="size-4" />
      </button>
      <Popover open={abierto} onOpenChange={abrir}>
        {/* El nombre del botón es el período que se ve ("Feb 28, 2026"), como el DatePicker. */}
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(BOTON, 'min-w-0 gap-2 border-l px-3 font-medium whitespace-nowrap data-[state=open]:bg-surface-subtle sm:min-w-[184px]', enHoy ? 'border-white/30 data-[state=open]:bg-dash-blue-hover' : 'border-line')}
          >
            <Calendar aria-hidden className={cn('size-4 shrink-0', enHoy ? 'text-white' : 'text-dash-blue')} />
            <span className="truncate">{conRango ? etiquetaRango(value!, fin!) : value ? etiquetaPeriodo(value, periodo) : vacio ?? 'All dates'}</span>
            <ChevronDown aria-hidden className={cn('size-3.5 shrink-0 transition-transform', enHoy ? 'text-white' : 'text-ink-muted', abierto && 'rotate-180')} />
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" collisionPadding={12} aria-label="Select date" className={POPOVER_FECHA}>
          <MonthCalendar
            month={mes}
            onMonthChange={setMes}
            from={desde}
            to={hasta}
            marked={marked}
            yearNav
            onPick={elegir}
            onHover={rango ? setSobre : undefined}
          />
          {rango && (
            <p className="mt-2 text-[12px] text-ink-muted" aria-live="polite">
              {ancla ? 'Now pick the end date.' : 'Pick a day, or two days for a range.'}
            </p>
          )}
        </PopoverContent>
      </Popover>
      {value && onClear && (
        <button type="button" aria-label={conRango ? 'Clear dates' : 'Clear date'} title={conRango ? 'Clear dates' : 'Clear date'} onClick={onClear} className={cn(BOTON, 'w-8 border-l', enHoy ? 'border-white/30' : 'border-line')}>
          <X className="size-3.5" />
        </button>
      )}
    </div>
  )
}
