import { forwardRef, Fragment, type ButtonHTMLAttributes } from 'react'
import { ListFilter, Search, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SELECCIONADO } from '@/lib/estilos'
import { Globo } from '@/components/ui/globo'
import { AgarreHoja } from '@/components/ui/agarre-hoja'
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/* El filtro de la app, uno solo para todas las pantallas (antes había un ícono suelto en el Dashboard, un select nativo en
   Accounts, un desplegable propio en la Problem List y un popover en Workflows). Mismo botón -ícono, "Filter" y cuántos
   filtros hay aplicados- y mismo menú: grupos de varias opciones (casillas) o de una (radio), con cantidad o ícono por
   opción, búsqueda opcional y Clear all. Sin puntos de color: el estado se lee por el nombre (Julián, 2026-11-20). Se
   aplica al tocar, sin botón Apply. Ver Components / Forms and input / Filter. */

export type FilterOption = string | {
  value: string
  label?: string
  /** Cuántas filas tiene esa opción. */
  count?: number
  icon?: LucideIcon
  disabled?: boolean
}

export type FilterGroup =
  | { title?: string; type?: 'multiple'; options: FilterOption[]; value: string[]; onChange: (v: string[]) => void }
  | { title?: string; type: 'single'; options: FilterOption[]; value: string; onChange: (v: string) => void; /** El valor de "sin filtro" (All, o el que abre por defecto): no cuenta y Clear all vuelve a él. */ defaultValue?: string }

export type FilterSearch = { label: string; placeholder?: string; value: string; onChange: (v: string) => void }

/* Mismos nombres y altos que Button (sm 28 · md 32 · lg 36): antes "md" medía 36 acá y 32 en Button, y un filtro "md" no
   quedaba alineado con un botón "md". md es el default: es el de la barra de una página (auditoría de normalización). */
const TAMANO = {
  sm: 'h-7 gap-1.5 px-2.5 text-[12px] [&_svg]:size-3.5',
  md: 'h-8 gap-1.5 px-3 text-[13px] [&_svg]:size-4',
  lg: 'h-9 gap-2 px-3 text-[13px] [&_svg]:size-4',
} as const

/* El aspecto del botón del filtro. Lo comparten los otros botones de herramientas de una tabla (Columns), para que la
   fila se vea pareja. */
export const filterTriggerClasses = (size: keyof typeof TAMANO = 'md', aplicado = false) => cn(
  'focus-visible:outline-dash-blue inline-flex shrink-0 items-center rounded-md border font-medium whitespace-nowrap shadow-xs transition-colors duration-(--duracion-media) disabled:pointer-events-none disabled:opacity-40',
  TAMANO[size],
  aplicado ? SELECCIONADO : 'data-[state=open]:border-dash-blue border-line bg-surface text-ink hover:bg-surface-muted',
)

/* El botón del filtro. Solo, sin menú, sirve para los filtros que todavía no filtran. Aplicado, el nombre arranca con lo
   visible, "Filter 1" (2.5.3, portal.md "WCAG"). */
export const FilterTrigger = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Cuántos filtros hay aplicados; con 1 o más el botón se pinta de azul. */
  count?: number
  size?: keyof typeof TAMANO
  /** Nombre para lectores de pantalla ("Filter appointments"). */
  label?: string
}>(({ count = 0, size = 'md', label = 'Filter', className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={count ? `Filter ${count} applied${label.replace(/^Filter\s*/i, '').replace(/^(?=.)/, ' to ')}` : label}
    className={cn(filterTriggerClasses(size, count > 0), className)}
    {...props}
  >
    <ListFilter aria-hidden />
    Filter
    <Globo n={count} texto={['filter applied', 'filters applied']} invertido sinTooltip />
  </button>
))
FilterTrigger.displayName = 'FilterTrigger'

const opcion = (o: FilterOption) => (typeof o === 'string' ? { value: o } : o)

/* Lo que va adentro de cada opción: ícono, el nombre y la cantidad. */
export function FilterOptionLabel({ o, reservar }: { o: Exclude<FilterOption, string>; /** Otras opciones del grupo llevan ícono: deja el lugar para que los nombres queden alineados. */ reservar?: boolean }) {
  const Icono = o.icon
  return (
    <>
      {Icono ? <Icono className="size-3.5 shrink-0 text-ink-muted" aria-hidden />
        : reservar ? <span aria-hidden className="size-3.5 shrink-0" /> : null}
      <span className="min-w-0 flex-1 truncate">{o.label ?? o.value}</span>
      {o.count !== undefined && <span className={cn('text-[11px] tabular-nums', o.count ? 'text-ink-muted' : 'text-ink-faint')}>{o.count}</span>}
    </>
  )
}

export function FilterMenu({
  label = 'Filter', options, value, onChange, groups, search, result, size = 'md', align = 'end', tour, disabled,
}: {
  /** Nombre para lectores de pantalla y título del menú. */
  label?: string
  /** Forma corta: un solo grupo de varias opciones. */
  options?: FilterOption[]
  value?: string[]
  onChange?: (v: string[]) => void
  groups?: FilterGroup[]
  search?: FilterSearch
  /** Una línea al pie con lo que queda: "4 of 6 workflows". */
  result?: string
  /** md 36px junto a buscadores · sm 28px en encabezados de cards y paneles. */
  size?: keyof typeof TAMANO
  align?: 'start' | 'end'
  /** Ancla del tour de ayuda. */
  tour?: string
  disabled?: boolean
}) {
  const grupos: FilterGroup[] = groups ?? [{ type: 'multiple', options: options ?? [], value: value ?? [], onChange: onChange ?? (() => {}) }]
  const aplicados =
    grupos.reduce((n, g) => n + (g.type === 'single' ? (g.value !== (g.defaultValue ?? '') ? 1 : 0) : g.value.length), 0) + (search?.value.trim() ? 1 : 0)
  const limpiar = () => {
    grupos.forEach((g) => (g.type === 'single' ? g.onChange(g.defaultValue ?? '') : g.onChange([])))
    search?.onChange('')
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild disabled={disabled}>
        <FilterTrigger count={aplicados} size={size} label={label} data-tour={tour} />
      </DropdownMenuTrigger>
      {/* Portal: en el celular el menú es una hoja abajo, con opciones más altas para el dedo (portal.md, "Celular (3)"). */}
      <DropdownMenuContent align={align} className="hoja-celular w-[248px] max-md:max-h-[75svh] max-md:w-screen max-md:rounded-b-none max-md:rounded-t-2xl max-md:px-3 max-md:pb-[calc(0.75rem+env(safe-area-inset-bottom))] max-md:[&_[role=menuitemcheckbox]]:py-2.5 max-md:[&_[role=menuitemcheckbox]]:text-[15px] max-md:[&_[role=menuitemradio]]:py-2.5 max-md:[&_[role=menuitemradio]]:text-[15px]">
        <AgarreHoja />
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <span className="text-[12px] font-semibold text-ink">Filters</span>
          {aplicados > 0 && (
            <button type="button" onClick={limpiar} className="text-dash-blue text-[12px] font-medium hover:underline">Clear all</button>
          )}
        </div>
        {/* La búsqueda va primero, antes de las opciones. */}
        {search && (
          <>
            <DropdownMenuSeparator />
            <label className="flex flex-col gap-1.5 px-2 py-1.5">
              <span className="text-[11px] font-semibold text-ink-muted">{search.label}</span>
              <span className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-faint" />
                <input
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                  /* El menú busca por la letra que se toca: acá las teclas son del campo. */
                  onKeyDown={(e) => e.stopPropagation()}
                  placeholder={search.placeholder ?? 'Search...'}
                  className="focus:border-dash-blue h-8 w-full rounded-md border border-line bg-surface pr-2 pl-8 text-[12px] placeholder:text-ink-faint focus:outline-none"
                />
              </span>
            </label>
          </>
        )}
        {grupos.map((g, i) => {
          const opciones = g.options.map(opcion)
          const reservar = opciones.some((o) => o.icon)
          return (
          <Fragment key={i}>
            <DropdownMenuSeparator />
            {g.title && <DropdownMenuLabel className="text-[11px] font-semibold text-ink-muted">{g.title}</DropdownMenuLabel>}
            {g.type === 'single' ? (
              <DropdownMenuRadioGroup value={g.value} onValueChange={g.onChange}>
                {opciones.map((o) => (
                  <DropdownMenuRadioItem key={o.value} value={o.value} disabled={o.disabled} className="gap-2 text-[13px]">
                    <FilterOptionLabel o={o} reservar={reservar} />
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            ) : (
              opciones.map((o) => (
                <DropdownMenuCheckboxItem
                  key={o.value}
                  checked={g.value.includes(o.value)}
                  disabled={o.disabled && !g.value.includes(o.value)}
                  onCheckedChange={() => g.onChange(g.value.includes(o.value) ? g.value.filter((x) => x !== o.value) : [...g.value, o.value])}
                  onSelect={(e) => e.preventDefault()}
                  className="gap-2 text-[13px]"
                >
                  <FilterOptionLabel o={o} reservar={reservar} />
                </DropdownMenuCheckboxItem>
              ))
            )}
          </Fragment>
          )
        })}
        {result && (
          <>
            <DropdownMenuSeparator />
            <p className="px-2 py-1 text-[11px] text-ink-muted tabular-nums">{result}</p>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
