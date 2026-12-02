import { TARJETA_SELECCIONADA } from '@/lib/estilos'
import { buttonClasses } from '@/components/ui/button'
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { Drawer, DrawerSection, useEnDrawer, type DrawerSize } from '@/components/ui/drawer'
import { ChevronDown, Check, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Chip, type ChipTone } from '@/components/ui/chip'
import { DatePicker, PartesFecha, formatMDY } from '@/components/ui/date-picker'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { CountryFlag } from '@/components/ui/country-flag'
import { OPCIONES_CODIGO, paisDe } from '@/data/paises'

/* Primitivos de los formularios de Patients (Figma 3640:73356 y hermanos).
   Campo = label 12px + control de 36px, alto total 56 con gap.
   Escala unificada con el resto de la app: label 12, control 13. */

export function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <span className="block text-xs font-medium text-ink">
      {children}
      {required && <span className="text-required">*</span>}
    </span>
  )
}

/* El mensaje de validación vive pegado al campo. Los toasts quedan
   reservados para el resultado de la acción (guardar, borrar, descargar). */
export function FieldError({ children }: { children?: string }) {
  if (!children) return null
  return <span className="-mt-1 block text-[11px] leading-[1.35] text-field-error">{children}</span>
}

/* Texto de ayuda debajo del campo. Si hay error, se muestra el error en su
   lugar. */
export function FieldHint({ children }: { children?: React.ReactNode }) {
  if (!children) return null
  return <span className="-mt-1 block text-[12px] leading-[1.4] text-ink-muted">{children}</span>
}

/* Aspecto común de los controles: borde gris, foco azul, error rojo y
   deshabilitado gris. Lo usan todos los campos de este archivo. */
export const control = (error?: string) =>
  cn(
    'w-full rounded-md border bg-surface text-[13px] shadow-xs placeholder:text-ink-faint focus:outline-none',
    'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-faint disabled:shadow-none',
    error ? 'border-field-error focus:border-field-error' : 'focus:border-dash-blue border-line',
  )

const pie = (error?: string, hint?: React.ReactNode) => (error ? <FieldError>{error}</FieldError> : <FieldHint>{hint}</FieldHint>)

export function TextField({
  label, placeholder, required, className, value, onChange, error, hint, disabled, hideLabel, numero,
}: {
  label: string
  /** Un importe o un porcentaje en una tabla: alineado a la derecha, con cifras del mismo ancho. */
  numero?: boolean
  /** Rótulo sólo para lectores de pantalla: el campo va en una celda de tabla con su encabezado arriba. */
  hideLabel?: boolean
  placeholder?: string
  required?: boolean
  className?: string
  value?: string
  onChange?: (v: string) => void
  /** Mensaje de validación. Pinta el borde en rojo y se muestra debajo. */
  error?: string
  /** Texto de ayuda debajo del campo. */
  hint?: React.ReactNode
  disabled?: boolean
}) {
  return (
    <label className={cn('flex flex-col gap-2', className)}>
      {hideLabel ? <span className="sr-only">{label}</span> : <FieldLabel required={required}>{label}</FieldLabel>}
      <input
        aria-invalid={!!error || undefined}
        placeholder={placeholder}
        disabled={disabled}
        {...(onChange ? { value: value ?? '', onChange: (e) => onChange(e.target.value) } : value !== undefined ? { defaultValue: value } : {})}
        className={cn(control(error), 'h-9 px-3', numero && 'text-right tabular-nums')}
      />
      {pie(error, hint)}
    </label>
  )
}

/* Opciones ficticias por campo, para que los selects funcionen de verdad.
   Si un label no está acá, cae en OPCIONES_GENERICAS. */
const OPCIONES: Record<string, string[]> = {
  Gender: ['Female', 'Male', 'Other', 'Prefer not to say'],
  Race: ['White', 'Black or African American', 'Asian', 'Native American', 'Other'],
  Ethnicity: ['Hispanic or Latino', 'Not Hispanic or Latino'],
  Profession: ['Teacher', 'Engineer', 'Nurse', 'Retired', 'Student'],
  Nationality: ['Argentina', 'United States', 'Spain', 'Brazil', 'Mexico'],
  Language: ['English', 'Spanish', 'Portuguese', 'French'],
  Religion: ['Catholic', 'Protestant', 'Jewish', 'Muslim', 'None'],
  Country: ['United States', 'Argentina', 'Spain', 'Mexico'],
  State: ['Arizona', 'California', 'Florida', 'New York', 'Texas'],
  Relationship: ['Parent', 'Legal guardian', 'Sibling', 'Spouse'],
  Guardian: ['Mara Otero', 'Elias Aguirre', 'Nadia Duarte'],
  Requestor: ['Front desk', 'Provider', 'Patient', 'Referral'],
  'Reason for visit': ['Consultation', 'Routine cleaning', 'Emergency', 'Follow-up'],
  Operatory: ['Operatory 1', 'Operatory 2', 'Operatory 3'],
  Status: ['Proposed', 'Check-in', 'Booked', 'In progress', 'Fulfilled'],
  'Start time': ['08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM'],
  'End time': ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM'],
}
const OPCIONES_GENERICAS = ['Option A', 'Option B', 'Option C']

/* Abre un desplegable hacia arriba si abajo no entra y arriba hay más lugar, así no hay que scrollear el drawer para ver
   las opciones (Julián, 2026-11-04). Mide contra el contenedor con scroll más cercano (el cuerpo del drawer) o la ventana. */
function useHaciaArriba(ref: React.RefObject<HTMLElement | null>, abierto: boolean, alto: number) {
  const [arriba, setArriba] = useState(false)
  useLayoutEffect(() => {
    if (!abierto || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    let techo = 0
    let piso = window.innerHeight
    for (let el = ref.current.parentElement; el; el = el.parentElement) {
      if (!/(auto|scroll)/.test(getComputedStyle(el).overflowY)) continue
      const c = el.getBoundingClientRect()
      techo = Math.max(techo, c.top)
      piso = Math.min(piso, c.bottom)
      break
    }
    const abajo = piso - r.bottom
    setArriba(abajo < alto && r.top - techo > abajo)
  }, [abierto, alto, ref])
  return arriba
}
const MENU_ABAJO = 'top-[calc(100%+4px)]'
const MENU_ARRIBA = 'bottom-[calc(100%+4px)]'

export function SelectField({
  label, placeholder = 'Select', required, className, options,
  value: valueProp, onChange, error, hint, disabled, hideLabel, icono, buscable, buscarPlaceholder = 'Search',
}: {
  label: string
  /** Rótulo sólo para lectores de pantalla (el botón lo lleva como aria-label): para una celda de tabla. */
  hideLabel?: boolean
  placeholder?: string
  required?: boolean
  className?: string
  options?: string[]
  value?: string
  onChange?: (v: string) => void
  error?: string
  hint?: React.ReactNode
  disabled?: boolean
  /** Algo a la izquierda de cada opción y de la elegida (la bandera de CountryCodeField). */
  icono?: (opcion: string) => React.ReactNode
  /** Lista larga (los 245 países): un buscador arriba de las opciones, con el foco puesto. */
  buscable?: boolean
  buscarPlaceholder?: string
}) {
  const todas = options ?? OPCIONES[label] ?? OPCIONES_GENERICAS
  const [busqueda, setBusqueda] = useState('')
  const q = busqueda.trim().toLowerCase()
  const items = buscable && q ? todas.filter((o) => o.toLowerCase().includes(q)) : todas
  const [interno, setInterno] = useState<string | null>(null)
  const controlado = onChange !== undefined
  /* '' cuenta como vacío: si no, el botón se queda sin placeholder. */
  const value = controlado ? (valueProp || null) : interno
  const setValue = (v: string) => (controlado ? onChange!(v) : setInterno(v))
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const arriba = useHaciaArriba(ref, open, Math.min(todas.length * 36 + 8, 224) + (buscable ? 44 : 0) + 4)
  const lista = useRef<HTMLDivElement>(null)

  /* Al abrir, la lista arranca en la opción elegida (en 245 países, la de Estados Unidos queda lejos) y sin búsqueda. */
  useLayoutEffect(() => {
    if (!open) { setBusqueda(''); return }
    const elegida = lista.current?.querySelector<HTMLElement>('[data-elegida]')
    if (elegida && lista.current) lista.current.scrollTop = elegida.offsetTop - lista.current.clientHeight / 2
  }, [open])

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {!hideLabel && <FieldLabel required={required}>{label}</FieldLabel>}
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={hideLabel ? label : undefined}
          aria-invalid={!!error || undefined}
          disabled={disabled}
          className={cn(
            control(error),
            'flex h-9 items-center justify-between gap-2 px-3 transition-colors',
            open && !error && 'border-dash-blue',
            value ? 'text-ink' : 'text-ink-faint',
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            {value && icono?.(value)}
            <span className="min-w-0 truncate text-left">{value ?? placeholder}</span>
          </span>
          <ChevronDown className={cn('size-4 shrink-0 text-ink transition-transform', open && 'rotate-180')} />
        </button>
        {open && (
          <div className={cn('motion-safe:animate-[loc-in_var(--duracion-media)_var(--ease-fluido)] absolute left-0 z-30 flex w-full flex-col overflow-hidden rounded-md border border-line bg-surface shadow-lg', arriba ? MENU_ARRIBA : MENU_ABAJO)}>
            {buscable && (
              <div className="border-b border-line p-1.5">
                <div className="relative">
                  <Search aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-faint" />
                  <input
                    autoFocus
                    aria-label={`Search ${label}`}
                    placeholder={buscarPlaceholder}
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && items[0]) { e.preventDefault(); setValue(items[0]); setOpen(false) } }}
                    className="h-8 w-full rounded-md border border-line bg-surface pr-2 pl-8 text-[13px] placeholder:text-ink-faint focus:border-dash-blue focus:outline-none"
                  />
                </div>
              </div>
            )}
            <div ref={lista} className="relative max-h-56 overflow-y-auto py-1">
            {!items.length && <p className="px-3 py-4 text-center text-xs text-ink-muted">No matches.</p>}
            {items.map((o) => (
              <button
                key={o}
                type="button"
                data-elegida={value === o || undefined}
                onClick={() => { setValue(o); setOpen(false) }}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-[13px] hover:bg-surface-muted',
                  value === o && 'text-dash-blue font-medium',
                )}
              >
                <span className="flex min-w-0 items-center gap-2">{icono?.(o)}{o}</span>
                {value === o && <Check className="size-3.5 shrink-0" />}
              </button>
            ))}
            </div>
          </div>
        )}
      </div>
      {pie(error, hint)}
    </div>
  )
}

/* El código de país de un teléfono: los 245 países, con su bandera y un buscador por nombre o código (Julián,
   2026-11-04; patients.md). Un valor viejo ("+1", "(+1) United States of America (the)") se muestra como su país. */
export function CountryCodeField({ label = 'Country code', value, ...props }: Omit<React.ComponentProps<typeof SelectField>, 'icono' | 'label' | 'options' | 'buscable'> & { label?: string }) {
  return (
    <SelectField
      {...props} label={label} options={OPCIONES_CODIGO} buscable buscarPlaceholder="Search country or code"
      value={value && (paisDe(value)?.opcion ?? value)} icono={(o) => <CountryFlag opcion={o} />}
    />
  )
}

export function DateField({
  label, required, className, onChange, error, placeholder = 'Pick a date', valorInicial,
}: {
  label: string
  required?: boolean
  className?: string
  onChange?: (texto: string) => void
  error?: string
  placeholder?: string
  /** Una fecha ya cargada, como la devuelve onChange ("04/02/2025"): Edit Patient abre con el nacimiento puesto. */
  valorInicial?: string
}) {
  const [value, setValueRaw] = useState<Date | null>(() => {
    const f = valorInicial ? new Date(valorInicial) : null
    return f && !Number.isNaN(f.getTime()) ? f : null
  })
  const setValue = (d: Date | null) => {
    setValueRaw(d)
    if (d && onChange) onChange(formatMDY(d))
  }
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      {value ? (
        <DatePicker value={value} onChange={setValue} className="h-9 w-full" />
      ) : (
        <div className="relative">
          <button
            type="button"
            /* Sólo se usa para Birthdate: el calendario abre en un año de
               nacimiento plausible y no en el mes actual, que dejaría a todo
               paciente nuevo como recién nacido. Los saltos de año del picker
               llevan al año que haga falta. */
            onClick={() => setValue(new Date(1990, 0, 1))}
            aria-invalid={!!error || undefined}
            className={cn(
              'flex h-9 w-full items-center gap-2 rounded-md border bg-surface px-3 text-[13px] text-ink-faint [&_svg]:size-4 [&_svg]:shrink-0',
              'shadow-xs focus:outline-none',
              error ? 'border-field-error' : 'focus:border-dash-blue border-line',
            )}
          >
            <PartesFecha texto={placeholder} />
          </button>
        </div>
      )}
      <FieldError>{error}</FieldError>
      <span className="sr-only">{value ? formatMDY(value) : 'sin fecha'}</span>
    </div>
  )
}

/* Este bloque aparece 3 veces en el mismo formulario del Figma, en posiciones
   que no se relacionan entre sí. Se replica tal cual. */
export function OptionCheckbox({
  label,
  checked,
  defaultChecked = true,
  onChange,
  disabled,
  className,
}: {
  label: React.ReactNode
  className?: string
  /** Sólo para controlarlo desde afuera; sin esto se maneja solo. */
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (v: boolean) => void
  disabled?: boolean
}) {
  /* Antes recibía `checked` con default true y sin `onChange` quedaba
     congelado: se veía tildado y no había forma de destildarlo. Ahora, si
     nadie lo controla, lleva su propio estado. */
  const [interno, setInterno] = useState(defaultChecked)
  const controlado = checked !== undefined
  const on = controlado ? checked : interno

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={on}
      disabled={disabled}
      onClick={() => {
        if (!controlado) setInterno(!on)
        onChange?.(!on)
      }}
      className={cn(
        'flex w-full items-start gap-2.5 rounded-lg p-3 text-left transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue disabled:cursor-not-allowed disabled:opacity-40',
        on ? TARJETA_SELECCIONADA : 'bg-surface shadow-inner-card hover:bg-surface-muted',
        className,
      )}
    >
      <span
        className={cn(
          'mt-px flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
          on ? 'bg-dash-blue border-dash-blue' : 'border-line-strong bg-surface',
        )}
      >
        {on && <Check className="size-3 text-white" strokeWidth={3} />}
      </span>
      <span className="text-xs leading-[1.45] text-ink">{label}</span>
    </button>
  )
}

/* El texto largo se repite en New Patient, Add/Edit Relationship y en el drawer
   de planes de tratamiento: en los tres el Figma lo escribe así, aunque en
   varias posiciones no venga a cuento (anomalía 43). */
export function LinkPersonCheckbox(props: Omit<React.ComponentProps<typeof OptionCheckbox>, 'label'>) {
  return (
    <OptionCheckbox
      {...props}
      label="Use this option only to link a person that already exists in the system (e.g employee, subscriber, contact, etc)"
    />
  )
}

/* Un grupo de campos que se pliega: cerrado muestra el título y un resumen de lo cargado, así un formulario largo (el
   contacto y la dirección del guardián) no estira el paso. Con algo por corregir se abre solo y queda en rojo.
   patients.md, 2026-11-04. */
export function CollapsibleFields({
  title, required, summary, error, defaultOpen = false, children,
}: {
  title: string
  required?: boolean
  /** Lo cargado en una línea ("+1 (324) 359-6750"), o qué falta cargar. */
  summary: string
  /** Hay un campo adentro con error: abre el grupo y lo pinta de rojo. */
  error?: boolean
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [abierto, setAbierto] = useState(defaultOpen || !!error)
  /* Se abre en el mismo render en que aparece el error, así el foco llega al campo (useFormPaciente.enfocar). */
  const [errorPrevio, setErrorPrevio] = useState(error)
  if (error !== errorPrevio) {
    setErrorPrevio(error)
    if (error) setAbierto(true)
  }
  const id = useId()
  return (
    <div className={cn('rounded-lg border bg-surface', error ? 'border-field-error' : 'border-line')}>
      <button
        type="button"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((v) => !v)}
        className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue"
      >
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block text-[13px] font-semibold text-ink">
            {title}
            {required && <span className="text-required">*</span>}
          </span>
          <span className={cn('mt-0.5 block truncate text-xs', error ? 'text-field-error' : 'text-ink-muted')}>{summary}</span>
        </span>
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-ink transition-transform', abierto && 'rotate-180')} />
      </button>
      {abierto && <div id={id} className="border-t border-line p-3 pt-4">{children}</div>}
    </div>
  )
}

/* Input con lupa y sugerencias, el patrón de los modales clínicos del Figma
   (3648:59976 y hermanos): el campo principal siempre es una búsqueda. */
export function SearchField({
  label, required, className, options = [], value = '', onChange, error,
  placeholder = 'Search...', hint, disabled, subtext, emptyText, clearable,
}: {
  label: string
  required?: boolean
  className?: string
  options?: string[]
  value?: string
  onChange?: (v: string) => void
  error?: string
  placeholder?: string
  hint?: React.ReactNode
  disabled?: boolean
  /** Segunda línea por sugerencia, para desambiguar (New Appointment: fecha de nacimiento y email del paciente, email
      del provider). Sin esto, cada sugerencia es sólo el nombre, como siempre (Julián, 2026-10-19). */
  subtext?: (opcion: string) => React.ReactNode
  /** Qué decir cuando lo escrito no coincide con nada ("Carrier not found."); sin esto, no se abre nada. */
  emptyText?: string
  /** ✕ a la derecha para vaciar el campo y volver a buscar (Insurance → Search for an existing subscription). */
  clearable?: boolean
}) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const sugerencias = value.trim()
    ? options.filter((o) => o.toLowerCase().includes(value.trim().toLowerCase()) && o !== value)
    : options

  useEffect(() => {
    if (!abierto) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [abierto])

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      <div ref={ref} className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" />
        <input
          value={value}
          placeholder={placeholder}
          aria-invalid={!!error || undefined}
          disabled={disabled}
          onChange={(e) => { onChange?.(e.target.value); setAbierto(true) }}
          onFocus={() => setAbierto(true)}
          className={cn(control(error), 'h-9 pl-9', clearable && value ? 'pr-9' : 'pr-3')}
        />
        {clearable && value && !disabled && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => { onChange?.(''); setAbierto(false) }}
            className="absolute top-1/2 right-1.5 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-dash-blue"
          >
            <X className="size-4" />
          </button>
        )}
        {abierto && emptyText && value.trim() && sugerencias.length === 0 && !options.includes(value) && (
          <div role="status" className="absolute top-[calc(100%+4px)] left-0 z-30 w-full rounded-md border border-line bg-surface px-3 py-8 text-center text-[13px] text-ink shadow-lg">
            {emptyText}
          </div>
        )}
        {abierto && sugerencias.length > 0 && (
          <div className="motion-safe:animate-[loc-in_var(--duracion-media)_var(--ease-fluido)] absolute top-[calc(100%+4px)] left-0 z-30 max-h-60 w-full overflow-y-auto rounded-md border border-line bg-surface py-1 shadow-lg">
            {sugerencias.map((o) => {
              const sub = subtext?.(o)
              return (
                <button
                  key={o}
                  type="button"
                  onClick={() => { onChange?.(o); setAbierto(false) }}
                  className="flex w-full flex-col items-start gap-0.5 px-3 py-2 text-left hover:bg-surface-muted"
                >
                  <span className="text-[13px]">{o}</span>
                  {sub && <span className="text-[11px] text-ink-muted">{sub}</span>}
                </button>
              )
            })}
          </div>
        )}
      </div>
      {pie(error, hint)}
    </div>
  )
}

/* Toda persona que se busca va igual (Julián, 2026-11-11, con un HTML de ejemplo): avatar, nombre · subtítulo (el número
   de paciente, o el ID de la suscripción; sin él, sólo el nombre) y abajo los datos como chips: el primero en gris
   (DOB, cargo, carrier) y el email o el plan en celeste. Ver insurance.md y patients.md, 2026-11-11. */
export type ChipPersona = { label: string; value: string; tone?: ChipTone }

/* DOB en gris y email en celeste: lo que desambigua a dos personas con el mismo nombre. */
export const chipsPersona = (dob?: string, email?: string): ChipPersona[] => [
  ...(dob ? [{ label: 'DOB', value: dob, tone: 'neutral' as const }] : []),
  ...(email ? [{ label: 'Email', value: email }] : []),
]

export function PersonaFila({ nombre, subtitulo, chips }: { nombre: string; subtitulo?: string; chips?: ChipPersona[] }) {
  return (
    <>
      <Avatar aria-hidden initials={inicialesDe(nombre)} size={36} />
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate text-[13px] text-ink">
          <span className="font-semibold">{nombre}</span>
          {subtitulo && <span className="text-xs text-ink-muted"> · {subtitulo}</span>}
        </span>
        {!!chips?.length && (
          <span className="mt-1.5 flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <Chip key={c.label} tone={c.tone} title={`${c.label}: ${c.value}`}>
                <span className="sr-only">{c.label}: </span>{c.value}
              </Chip>
            ))}
          </span>
        )}
      </span>
    </>
  )
}

/* Sin acentos ni mayúsculas: "martinez" encuentra a "Martínez". */
const normalizar = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/* Buscador de una persona (paciente, provider, contacto…), igual en toda la app. Cada sugerencia es una card con
   avatar, nombre · subtítulo y los datos como chips (PersonaFila); se busca en todo eso, sin acentos. Las sugerencias
   flotan pegadas al input (Julián, 2026-10-21) y se recorren con ↑ ↓, Enter elige y Esc cierra. La elegida
   **reemplaza al input** con una ✕ para cambiarla (Julián, 2026-11-11, con un HTML de ejemplo): antes quedaba el texto
   en el input y la card debajo, repitiendo lo mismo. Sin resultados mientras no se escribe nada.
   "Elegida" sale sólo de comparar `value` contra `personas` (no hay estado propio). Ver design-reference/design-system.md. */
export function PersonSearchField({
  label, required, className, personas = [], value = '', onChange, error, placeholder = 'Search by name', hint, disabled, emptyText,
  nombre: nombreDe = (v) => v, texto, subtitulo, chips,
}: {
  label: string
  required?: boolean
  className?: string
  /** Claves buscables (el nombre, o "Nombre - ID" si puede repetirse). */
  personas?: string[]
  value?: string
  onChange?: (v: string) => void
  error?: string
  placeholder?: string
  hint?: React.ReactNode
  disabled?: boolean
  /** Qué decir si lo escrito no coincide con nadie; sin esto, no se abre nada. */
  emptyText?: string
  /** El nombre que muestra la card cuando `personas` trae claves únicas ("John Smith - JASD…" → "John Smith"). */
  nombre?: (valor: string) => string
  /** Dónde se busca lo escrito; por default, en el nombre, el subtítulo y los chips. */
  texto?: (valor: string) => string
  /** Al lado del nombre, en gris: el número de paciente (sólo si es paciente) o el ID de la suscripción. */
  subtitulo?: (valor: string) => string | undefined
  /** Los datos debajo del nombre, como chips (DOB y email con `chipsPersona`). */
  chips?: (valor: string) => ChipPersona[] | undefined
}) {
  const [abierto, setAbierto] = useState(false)
  const [activa, setActiva] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listaId = useId()
  const elegida = !!value.trim() && personas.includes(value)
  const textoDe = texto ?? ((v: string) => [nombreDe(v), subtitulo?.(v), ...(chips?.(v)?.map((c) => c.value) ?? [])].join(' '))
  const q = normalizar(value.trim())
  const sugerencias = !elegida && q ? personas.filter((p) => normalizar(textoDe(p)).includes(q)) : []
  const visible = abierto && sugerencias.length > 0
  const arriba = useHaciaArriba(ref, visible, Math.min(sugerencias.length * 64 + 8, 288) + 4)

  useEffect(() => {
    if (!abierto) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setAbierto(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [abierto])

  const elegir = (v: string) => { onChange?.(v); setAbierto(false) }
  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setAbierto(true)
      setActiva((n) => Math.max(0, Math.min(sugerencias.length - 1, n + (e.key === 'ArrowDown' ? 1 : -1))))
    } else if (e.key === 'Enter' && visible && sugerencias[activa]) {
      e.preventDefault()
      elegir(sugerencias[activa])
    } else if (e.key === 'Escape' && abierto) {
      e.stopPropagation()
      setAbierto(false)
    }
  }

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      {elegida ? (
        <div className="relative">
          <div className={cn('flex items-center gap-3 rounded-lg p-3 pr-11', error ? 'border border-field-error bg-surface' : TARJETA_SELECCIONADA, disabled && 'opacity-40')}>
            <PersonaFila nombre={nombreDe(value)} subtitulo={subtitulo?.(value)} chips={chips?.(value)} />
          </div>
          {!disabled && (
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => { onChange?.(''); setActiva(0); setAbierto(false); requestAnimationFrame(() => inputRef.current?.focus()) }}
              className={cn('absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue', error ? 'hover:bg-surface-muted' : 'hover:bg-surface')}
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      ) : (
        <div ref={ref} className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" />
          <input
            ref={inputRef}
            value={value}
            placeholder={placeholder}
            aria-label={label}
            aria-invalid={!!error || undefined}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={visible}
            aria-controls={listaId}
            aria-activedescendant={visible ? `${listaId}-${activa}` : undefined}
            autoComplete="off"
            disabled={disabled}
            onChange={(e) => { onChange?.(e.target.value); setActiva(0); setAbierto(true) }}
            onFocus={() => setAbierto(true)}
            onKeyDown={teclas}
            className={cn(control(error), 'h-9 pl-9', value && !disabled ? 'pr-10' : 'pr-3')}
          />
          {/* Con algo escrito, ✕ para borrarlo de una (como red.dev; relationships.md, 2026-11-12). */}
          {value && !disabled && (
            <button
              type="button"
              aria-label={`Clear ${label}`}
              onClick={() => { onChange?.(''); setActiva(0); inputRef.current?.focus() }}
              className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-surface-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue"
            >
              <X className="size-4" />
            </button>
          )}
          {visible && (
            <div id={listaId} role="listbox" aria-label={label} className={cn('motion-safe:animate-[loc-in_var(--duracion-media)_var(--ease-fluido)] absolute left-0 z-30 flex max-h-72 w-full flex-col gap-1 overflow-y-auto rounded-md border border-line bg-surface p-1 shadow-lg', arriba ? MENU_ARRIBA : MENU_ABAJO)}>
              {sugerencias.map((v, i) => (
                <button
                  key={v}
                  id={`${listaId}-${i}`}
                  type="button"
                  role="option"
                  aria-selected={i === activa}
                  tabIndex={-1}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiva(i)}
                  onClick={() => elegir(v)}
                  className={cn('flex items-center gap-3 rounded-md p-2 text-left', i === activa ? 'bg-surface-muted' : 'hover:bg-surface-muted')}
                >
                  <PersonaFila nombre={nombreDe(v)} subtitulo={subtitulo?.(v)} chips={chips?.(v)} />
                </button>
              ))}
            </div>
          )}
          {abierto && emptyText && q && !sugerencias.length && (
            <p role="status" className="absolute top-[calc(100%+4px)] left-0 z-30 w-full rounded-md border border-line bg-surface px-3 py-6 text-center text-xs text-ink-muted shadow-lg">
              {emptyText}
            </p>
          )}
        </div>
      )}
      {pie(error, hint)}
    </div>
  )
}

/* El Figma pide una fecha tipeada con placeholder "DD / MM / YY" (pasó a "MM / DD / YY", como red.dev), no el
   calendario. Se formatea sola a medida que se escribe. */
export function DateTextField({
  label, required, className, value = '', onChange, error, hint, disabled,
}: {
  label: string
  required?: boolean
  className?: string
  value?: string
  onChange?: (v: string) => void
  error?: string
  hint?: React.ReactNode
  disabled?: boolean
}) {
  const formatear = (bruto: string) => {
    const d = bruto.replace(/\D/g, '').slice(0, 6)
    return [d.slice(0, 2), d.slice(2, 4), d.slice(4, 6)].filter(Boolean).join(' / ')
  }
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      <input
        inputMode="numeric"
        value={value}
        placeholder="MM / DD / YY"
        aria-invalid={!!error || undefined}
        disabled={disabled}
        onChange={(e) => onChange?.(formatear(e.target.value))}
        className={cn(control(error), 'h-9 px-3')}
      />
      {pie(error, hint)}
    </div>
  )
}

export function TextArea({
  label, required, className, placeholder, value = '', onChange, error, hint, disabled, rows = 4,
}: {
  label: string
  required?: boolean
  className?: string
  placeholder?: string
  value?: string
  onChange?: (v: string) => void
  error?: string
  hint?: React.ReactNode
  disabled?: boolean
  rows?: number
}) {
  return (
    /* Un <label> como TextField: el rótulo nombra al campo para el lector de pantalla y lo enfoca al tocarlo. */
    <label className={cn('flex flex-col gap-2', className)}>
      <FieldLabel required={required}>{label}</FieldLabel>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        aria-invalid={!!error || undefined}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        className={cn(control(error), 'resize-none px-3 py-2')}
      />
      {pie(error, hint)}
    </label>
  )
}

export function SectionCard({
  title, className, children,
}: { title: string; className?: string; children: React.ReactNode }) {
  /* Dentro de un drawer va sin caja, con el título suelto, como en Confidentally 2.0. */
  if (useEnDrawer()) return <DrawerSection title={title} className={className}>{children}</DrawerSection>
  return (
    <section className={cn('rounded-lg bg-surface p-4 shadow-panel sm:p-5', className)}>
      <h2 className="text-sm font-bold text-ink">{title}</h2>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  )
}

/* Los formularios que se abren encima de una pantalla. Desde 2026-10-06 se abren como drawer (ui/drawer), no como modal
   centrado: Julián pidió que todo pop up sea un drawer, con los pasos de Confidentally 2.0 cuando el formulario tiene
   varias partes. El ancho pedido elige el tamaño del drawer. Ver Components / Overlays / Drawer. */
const tamanoDe = (width: string): DrawerSize => {
  const px = Number(width.match(/\d+/)?.[0] ?? 860)
  return px <= 480 ? 'md' : px <= 640 ? 'lg' : px <= 860 ? 'xl' : '2xl'
}

export function ModalShell({
  title, description, onClose, children, footer, actions, aside, width = 'max-w-[860px]', steps, step, tabs,
}: {
  title: string
  description?: string
  onClose: () => void
  children: React.ReactNode
  /** Pie suelto (FormFooter o botones): en el drawer van lado a lado y del mismo ancho. */
  footer?: React.ReactNode
  /** Pie ya armado para el drawer (DrawerActions), con pasos o sin ellos. */
  actions?: React.ReactNode
  /** Panel de apoyo: se despliega al costado del drawer. */
  aside?: React.ReactNode
  width?: string
  steps?: readonly string[]
  step?: number
  /** Pestañas en lugar de pasos (ver Drawer). */
  tabs?: React.ReactNode
}) {
  return (
    <Drawer
      open
      onClose={onClose}
      title={title}
      description={description}
      steps={steps}
      step={step}
      tabs={tabs}
      size={tamanoDe(width)}
      footer={actions ?? footer}
      footerClassName={actions ? undefined : '[&_[data-form-footer]]:w-full [&_[data-form-footer]_button]:flex-1 [&_[data-form-footer]_button]:h-9'}
      aside={aside}
    >
      {children}
    </Drawer>
  )
}

/* Cancel y Save van SIEMPRE en la misma fila, uno al lado del otro. El par
   trae su propio contenedor en vez de depender del flex de quien lo use: así
   no hay contenedor angosto, columna ni wrap que los separe. */
/* En una pantalla, 32px como los botones del Ledger y Billing; en un drawer, 36px como los demás drawers (ModalShell). */
export function FormFooter({
  onCancel, onSave, cancelLabel = 'Cancel', saveLabel = 'Save', saveDisabled,
}: {
  onCancel: () => void
  onSave?: () => void
  cancelLabel?: string
  saveLabel?: string
  /** Save espera algo (los cargos de Patient Payment se están recargando). */
  saveDisabled?: boolean
}) {
  return (
    <div data-form-footer className="flex shrink-0 flex-nowrap items-center justify-end gap-3">
      <button
        type="button"
        onClick={onCancel}
        className={buttonClasses({ variant: 'secondary', size: 'md', className: 'px-6 shadow-xs' })}
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={saveDisabled}
        className={buttonClasses({ size: 'md', className: 'px-6' })}
      >
        {saveLabel}
      </button>
    </div>
  )
}
