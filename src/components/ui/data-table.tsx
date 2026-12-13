import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, GripVertical, MoveHorizontal, RotateCw, Search, SearchX, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState } from '@/components/ui/empty-state'
import { RowActionsMenu } from '@/components/ui/row-actions-menu'
import { FilterMenu, type FilterOption } from '@/components/ui/filter-menu'
import { Pagination } from '@/components/patients/ledger/Pagination'
import { ColumnPicker } from '@/components/patients/ledger/ColumnPicker'
import { BotonExpandirTodo } from '@/components/patients/ledger/LedgerRowDetail'
import { ManijaResize, useAnchoColumnas, useAnchoVisible } from '@/components/patients/ledger/useAnchoColumnas'
import { cn } from '@/lib/utils'
import { Deslizador, useHoverFluido, useEntrantes } from '@/lib/movimiento'
import { Avatar } from '@/components/ui/avatar'
import { InfoTip } from '@/components/ui/info-tip'
import { TABLA_ENCABEZADO, TABLA_LINK, TABLA_TEXTO } from '@/lib/estilos'
import { useMedia } from '@/lib/media'
import { ESCALAS, useAjustes } from '@/lib/accesibilidad'

/* Tabla estándar de la app: la misma anatomía que Patients, Team, Accounts y
   Documents -caja con borde, encabezado gris, filas con divisor, pie con
   "Showing X to Y of N" y paginación- en un solo componente. Se arma
   pasándole columnas y filas; lo demás se prende con props, incluidas las
   funciones del Ledger para reducir, achicar y filtrar: buscador, filtro,
   elegir columnas, anchos que se arrastran y filas que se expanden. Usa las
   mismas piezas que el Ledger (ColumnPicker, ManijaResize, FilterMenu). Ver
   Components / Text and data display / Tables en Storybook. */

export type DataTableColumn<T> = {
  key: string
  header: string
  /** Ancho fijo en px. Sin ancho, la columna se estira y ocupa lo que sobra. */
  width?: number
  align?: 'left' | 'center' | 'right'
  cell: (row: T) => ReactNode
  /** Siempre visible: no se puede ocultar desde Columns. */
  locked?: boolean
  /** Arranca oculta; se muestra desde Columns. */
  hidden?: boolean
  /** Explicación de la columna: suma el ⓘ (InfoTip) al lado del encabezado. */
  headerInfo?: string
  /** Secundaria: oculta debajo de 1024px para que entren Status y el ⋮; con Columns se vuelve a mostrar. */
  hideOnTablet?: boolean
}

/* Alto mínimo: una celda con dos líneas agranda la fila en vez de cortarse. */
const ALTO_FILA = { regular: 'min-h-14 py-2', compact: 'min-h-11 py-1.5' } as const
/* El ⋮ fijo tapa también el padding vertical de la fila. */
const FIJO_ALTO = { regular: '-my-2 self-stretch', compact: '-my-1.5 self-stretch' } as const
const ALINEAR = { left: 'justify-start text-left', center: 'justify-center text-center', right: 'justify-end text-right' } as const

/* Ancho mínimo de la columna que se estira. */
const MIN_FLEX = 160
const GAP = 12
const PADDING = 32

export function DataTable<T>({
  columns: columnasBase, rows, rowKey, rowLabel, selectable, rowActions, onRowClick, rowDetail, defaultExpanded, reorder,
  search, filter, columnPicker, hiddenColumns, resizable, actions, toolbarStart,
  llenar, pageSize: pageSizeInicial = 10, pageSizeOptions = FILAS_POR_PAGINA,
  density = 'regular', selected, onSelectedChange, ariaLabel,
  loading, error, disabled, isRowDisabled,
  empty = { title: 'No results', detail: 'Try a different search or filter.' },
}: {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  /** Nombre de la fila para lectores de pantalla (casilla y menú). */
  rowLabel?: (row: T) => string
  /** Casilla por fila y "seleccionar todo" en el encabezado. */
  selectable?: boolean
  /** Selección controlada desde afuera (ids), para mostrarla fuera de la tabla. */
  selected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** Ítems del menú ⋮ de cada fila (DropdownMenuItem). */
  rowActions?: (row: T) => ReactNode
  /** La fila entera es clickeable. */
  onRowClick?: (row: T) => void
  /** Detalle que se despliega al hacer clic en la fila, como en el Ledger. */
  rowDetail?: (row: T) => ReactNode
  /** Filas que arrancan desplegadas (ids); la tabla abre en la página de la primera. */
  defaultExpanded?: string[]
  /** Manija para reordenar filas arrastrando (o con ↑ ↓ desde el teclado).
      `canMove` deja fijas las filas que no se pueden mover. */
  reorder?: { onReorder: (from: T, to: T) => void; canMove?: (row: T) => boolean }
  /** Buscador arriba de la tabla. `match` decide si la fila coincide. */
  search?: { placeholder?: string; match: (row: T, query: string) => boolean }
  /** Filtro por categorías (el embudo). Sin nada tildado, se ve todo. Cada opción puede llevar cantidad y color. */
  filter?: { label: string; options: FilterOption[]; match: (row: T, selected: string[]) => boolean }
  /** Botón Columns para elegir qué columnas se ven. */
  columnPicker?: boolean
  /** Columnas ocultas controladas desde afuera: el Columns va en el encabezado de la card (Billing). */
  hiddenColumns?: string[]
  /** Bordes de columna que se arrastran para achicar o ensanchar. */
  resizable?: boolean
  /** A la derecha de la barra: acción principal, exportar… */
  actions?: ReactNode
  /** Al principio de la barra, a la izquierda: pestañas o el filtro de afuera (Billing). Una sola barra arriba de la tabla. */
  toolbarStart?: ReactNode
  /** Con el alto que le sobra a la pantalla (junto a un menú más alto): la tabla se estira y el pie queda abajo. */
  llenar?: boolean
  pageSize?: number
  /** Opciones de "Rows per page" en el pie; por defecto 10, 25 y 50 (tablas estandarizadas v2, 2026-11-24). */
  pageSizeOptions?: number[]
  density?: keyof typeof ALTO_FILA
  /** El nombre de la tabla para el lector de pantalla (WCAG 1.3.1). */
  ariaLabel?: string
  empty?: { icon?: LucideIcon; title: string; detail?: string }
  /** Cargando: filas grises en lugar de datos, y nada se puede tocar. */
  loading?: boolean
  /** No se pudieron traer los datos: el motivo y, si se puede, reintentar. */
  error?: { title: string; detail?: string; onRetry?: () => void }
  /** Toda la tabla de sólo lectura (sin permiso, o guardando): se ve atenuada. */
  disabled?: boolean
  /** Filas que no se pueden elegir ni accionar: se ven atenuadas. */
  isRowDisabled?: (row: T) => boolean
}) {
  /* La letra agrandada ensancha las columnas en la misma proporción: si no, el texto pisa a la de al lado. En celular
     no hay columnas, son cards (portal.md, 4g). */
  const escala = useMedia('(max-width: 767px)') ? 1 : ESCALAS[useAjustes().texto]
  const columns = useMemo(() => (escala === 1 ? columnasBase : columnasBase.map((c) => (c.width ? { ...c, width: Math.round(c.width * escala) } : c))), [columnasBase, escala])
  const [pageSize, setPageSize] = useState(pageSizeInicial)
  const [pagina, setPagina] = useState(() => {
    const i = defaultExpanded?.length ? rows.findIndex((r) => rowKey(r) === defaultExpanded[0]) : -1
    return i < 0 ? 1 : Math.floor(i / pageSizeInicial) + 1
  })
  const [elegidasPropias, setElegidasPropias] = useState<string[]>([])
  const elegidas = selected ?? elegidasPropias
  /* La última selección, para que dos clics seguidos no se pisen antes de
     que la tabla vuelva a dibujarse. */
  const ultima = useRef(elegidas)
  useLayoutEffect(() => { ultima.current = elegidas })
  const setElegidas = (f: (p: string[]) => string[]) => {
    const n = f(ultima.current)
    ultima.current = n
    if (!selected) setElegidasPropias(n)
    onSelectedChange?.(n)
  }
  const [q, setQ] = useState('')
  const [filtro, setFiltro] = useState<string[]>([])
  const [ocultasPropias, setOcultas] = useState<string[]>(() => columns.filter((c) => c.hidden && !c.locked).map((c) => c.key))
  /* En tablet las columnas secundarias arrancan ocultas; las que se vuelven a prender desde Columns quedan (README,
     Responsive, 2026-12-01). */
  const tablet = useMedia('(max-width: 1023px)')
  const [reMostradas, setReMostradas] = useState<string[]>([])
  const forzadas = tablet ? columns.filter((c) => c.hideOnTablet && !c.locked && !reMostradas.includes(c.key)).map((c) => c.key) : []
  const ocultas = [...new Set([...(hiddenColumns ?? ocultasPropias), ...forzadas])]
  const [anchoVista, setAnchoVista] = useState(0)
  const [abiertas, setAbiertas] = useState<string[]>(defaultExpanded ?? [])
  const refVisible = useAnchoVisible<HTMLDivElement>()
  useEffect(() => {
    const el = refVisible.current
    if (!el) return
    const medir = () => setAnchoVista(el.clientWidth)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [refVisible])
  const arrastrada = useRef<T | null>(null)
  /* El hover de las filas que se abren es un fondo que se desliza; no en las que se reordenan (cambian de lugar). */
  const cuerpo = useRef<HTMLDivElement>(null)
  /* Del skeleton a las filas: entran de a una en vez de cambiar de golpe (README, movimiento). */
  const cargaba = useRef(loading)
  const [recienCargada, setRecienCargada] = useState(false)
  useEffect(() => {
    const venia = cargaba.current
    cargaba.current = loading
    if (!venia || loading) return
    setRecienCargada(true)
    const t = window.setTimeout(() => setRecienCargada(false), 600)
    return () => window.clearTimeout(t)
  }, [loading])
  const hover = useHoverFluido(cuerpo, reorder ? '[data-nunca]' : '[role="row"][tabindex]:not([aria-selected="true"]):not([aria-expanded="true"])', 'y', false)
  const anchos = useAnchoColumnas<string>(Object.fromEntries(columns.map((c) => [c.key, c.width ?? MIN_FLEX])))

  /* Si las filas cambian desde afuera (la pantalla busca o filtra), se vuelve
     a la primera página. */
  const firma = `${rows.length}:${rows[0] ? rowKey(rows[0]) : ''}`
  const [firmaPrevia, setFirmaPrevia] = useState(firma)
  if (firma !== firmaPrevia) {
    setFirmaPrevia(firma)
    setPagina(1)
  }

  /* Buscar y filtrar primero; paginar después. */
  const filtradas = useMemo(
    () => rows.filter((r) => (!search || !q.trim() || search.match(r, q.trim())) && (!filter || filtro.length === 0 || filter.match(r, filtro))),
    [rows, search, q, filter, filtro],
  )
  const visiblesCols = columns.filter((c) => !ocultas.includes(c.key))

  const paginas = Math.max(1, Math.ceil(filtradas.length / pageSize))
  const actual = Math.min(pagina, paginas)
  const visibles = filtradas.slice((actual - 1) * pageSize, actual * pageSize)
  const desde = filtradas.length === 0 ? 0 : (actual - 1) * pageSize + 1
  const hasta = desde === 0 ? 0 : desde + visibles.length - 1

  /* Lo que aparece al buscar, filtrar o cambiar de página sube de a uno (no al reordenar). */
  const entra = useEntrantes(visibles.map(rowKey), !reorder)
  const bloqueada = (r: T) => !!isRowDisabled?.(r)
  const ids = visibles.filter((r) => !bloqueada(r)).map(rowKey)
  const inactiva = disabled || loading || !!error
  const todas = ids.length > 0 && ids.every((id) => elegidas.includes(id))
  const alternar = (id: string) => setElegidas((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const alternarTodas = () => setElegidas((p) => (todas ? p.filter((x) => !ids.includes(x)) : [...new Set([...p, ...ids])]))
  const alternarAbierta = (id: string) => setAbiertas((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const nombre = (r: T) => rowLabel?.(r) ?? rowKey(r)

  /* Ancho de cada columna: el arrastrado a mano, el fijo, o elástica. */
  const manual = (c: DataTableColumn<T>) => (resizable ? anchos.manual(c.key) : undefined)
  const elastica = (c: DataTableColumn<T>) => c.width === undefined && manual(c) === undefined
  const ancho = (c: DataTableColumn<T>) => {
    const w = manual(c) ?? c.width
    return w !== undefined ? { width: w, flexShrink: 0 } : { minWidth: MIN_FLEX }
  }
  /* Una columna a la derecha suma aire a su derecha: si no, el número queda pegado a la columna que sigue (Fee schedules,
     tablas estandarizadas v2, 2026-11-24). */
  const celda = (c: DataTableColumn<T>) =>
    cn('relative flex min-w-0 items-center', ALINEAR[c.align ?? 'left'], c.align === 'right' && 'pr-3', elastica(c) && 'flex-1')
  /* Si ya no queda columna elástica (se achicó a mano o se ocultó), un
     relleno ocupa lo que sobra y el menú de fila sigue pegado a la derecha. */
  const relleno = !visiblesCols.some(elastica) ? <div aria-hidden className="flex-1" /> : null

  /* Ancho mínimo: si no entra, la tabla scrollea dentro de su caja en vez de
     aplastar las columnas. */
  const extras = (selectable ? 16 : 0) + (rowActions ? 56 : 0) + (rowDetail ? 16 : 0) + (reorder ? 20 : 0)
  const huecos = visiblesCols.length - 1 + (selectable ? 1 : 0) + (rowActions ? 1 : 0) + (rowDetail ? 1 : 0) + (reorder ? 1 : 0)
  const minimo = visiblesCols.reduce((a, c) => a + (manual(c) ?? c.width ?? MIN_FLEX), 0) + extras + huecos * GAP + PADDING
  /* Si la tabla no entra, el ⋮ queda fijo a la derecha con una línea que lo separa de lo que scrollea. */
  const desborda = anchoVista > 0 && minimo > anchoVista + 1
  const fijo = desborda && '-mr-4 sticky right-0 z-[1] w-[72px] border-l border-line-row pr-4'

  const idsAbribles = rowDetail ? ids : []
  const todasAbiertas = idsAbribles.length > 0 && idsAbribles.every((id) => abiertas.includes(id))
  const hayBarra = !!(search || filter || columnPicker || actions || rowDetail || toolbarStart)
  const reiniciar = () => setPagina(1)

  return (
    <div className={cn('flex flex-col gap-3', llenar && 'lg:min-h-0 lg:flex-1')}>
      {hayBarra && (
        <div className={cn('flex flex-wrap items-center gap-2', inactiva && 'pointer-events-none opacity-40')} aria-disabled={inactiva || undefined}>
          {toolbarStart}
          {search && (
            <div className="relative w-[260px] max-w-full">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-faint" />
              <input
                value={q}
                disabled={inactiva}
                onChange={(e) => { setQ(e.target.value); reiniciar() }}
                placeholder={search.placeholder ?? 'Search'}
                aria-label={search.placeholder ?? 'Search'}
                className="h-9 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-[13px] shadow-xs placeholder:text-ink-faint focus:border-dash-blue focus:outline-none"
              />
            </div>
          )}
          {filter && <FilterMenu label={filter.label} options={filter.options} value={filtro} onChange={(v) => { setFiltro(v); reiniciar() }} />}
          {rowDetail && visibles.length > 0 && (
            <BotonExpandirTodo
              todasAbiertas={todasAbiertas}
              hayAlgunaAbierta={idsAbribles.some((id) => abiertas.includes(id))}
              onExpandirTodo={() => setAbiertas((p) => [...new Set([...p, ...idsAbribles])])}
              onColapsarTodo={() => setAbiertas((p) => p.filter((x) => !idsAbribles.includes(x)))}
            />
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {columnPicker && (
              <ColumnPicker
                columnas={columns.map((c) => ({ id: c.key, label: c.header, bloqueada: c.locked }))}
                ocultas={ocultas}
                onToggle={(id) => forzadas.includes(id) ? setReMostradas((p) => [...p, id]) : setOcultas((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))}
                onReset={() => { setOcultas([]); setReMostradas(columns.map((c) => c.key)) }}
              />
            )}
            {actions}
          </div>
        </div>
      )}

      <div
        ref={refVisible}
        data-tabla-scroll
        aria-busy={loading || undefined}
        aria-disabled={disabled || undefined}
        className={cn('overflow-x-auto rounded-lg border border-line-row bg-surface', llenar && 'lg:flex lg:flex-1 lg:flex-col', disabled && 'pointer-events-none select-none opacity-60')}
      >
        <div ref={cuerpo} {...hover.handlers} style={{ minWidth: minimo }} className={cn('relative', recienCargada && 'revelar-items', llenar && 'lg:flex lg:flex-1 lg:flex-col')}>
          <Deslizador estado={hover.estado} className="bg-surface-muted" />
          {/* WCAG 1.3.1: encabezado y filas son la tabla; el pie (paginador) queda afuera. */}
          <div role="table" aria-label={ariaLabel} className="contents">
          <div role="row" data-tabla-header className={cn('group/fila flex h-11 gap-3', TABLA_ENCABEZADO)}>
            {reorder && <span className="w-5 shrink-0" aria-hidden />}
            {rowDetail && <span className="w-4 shrink-0" aria-hidden />}
            {selectable && <Checkbox on={todas} onChange={alternarTodas} label="Select all rows" disabled={inactiva || ids.length === 0} />}
            {visiblesCols.map((c, i) => (
              <div key={c.key} role="columnheader" data-elastica={elastica(c) || undefined} className={celda(c)} style={ancho(c)}>
                <span className="truncate">{c.header}</span>
                {c.headerInfo && <InfoTip title={c.header} className="ml-0.5 [&>svg]:size-3.5">{c.headerInfo}</InfoTip>}
                {resizable && <ManijaResize id={c.key} label={c.header} estado={anchos} indice={i} />}
              </div>
            ))}
            {relleno}
            {rowActions && <div role="columnheader" className={cn('w-14 shrink-0 text-right', fijo && cn(fijo, 'flex items-center justify-end self-stretch rounded-tr-[7px] bg-surface-alt'))}>Actions</div>}
          </div>

          {loading ? (
            /* Filas grises con la forma de la tabla: se sabe qué va a venir. */
            Array.from({ length: Math.min(pageSize, 5) }, (_, i) => (
              <div key={i} aria-hidden className={cn('flex items-center gap-3 border-t border-line-row px-4', ALTO_FILA[density])}>
                {reorder && <span className="w-5 shrink-0" />}
                {rowDetail && <span className="w-4 shrink-0" />}
                {selectable && <span className="size-4 shrink-0 rounded bg-surface-muted" />}
                {visiblesCols.map((c) => (
                  <div key={c.key} className={celda(c)} style={ancho(c)}>
                    <span className="h-3 w-3/4 animate-pulse rounded bg-surface-muted motion-reduce:animate-none" />
                  </div>
                ))}
                {relleno}
                {rowActions && <span className={cn('w-14 shrink-0', fijo && cn(fijo, FIJO_ALTO[density], 'bg-surface'))} />}
              </div>
            ))
          ) : error ? (
            <div role="alert" className="flex flex-col items-center gap-2 border-t border-line-row px-6 py-10 text-center">
              <span className="flex size-9 items-center justify-center rounded-lg bg-dash-bad-bg">
                <TriangleAlert className="size-4 text-dash-bad-fg" />
              </span>
              <p className="text-sm font-bold text-ink">{error.title}</p>
              {error.detail && <p className="max-w-[320px] text-xs leading-[1.5] text-ink-muted">{error.detail}</p>}
              {error.onRetry && (
                <button type="button" onClick={error.onRetry} className="text-dash-blue mt-1 flex items-center gap-1.5 text-[13px] font-semibold hover:underline">
                  <RotateCw className="size-3.5" /> Try again
                </button>
              )}
            </div>
          ) : filtradas.length === 0 ? (
            <EmptyState
              icon={rows.length === 0 ? (empty.icon ?? SearchX) : SearchX}
              title={rows.length === 0 ? empty.title : 'No results'}
              detail={rows.length === 0 ? empty.detail : 'Nothing matches the current search or filter.'}
              className="border-t border-line-row"
            />
          ) : (
            visibles.map((r) => {
              const id = rowKey(r)
              const off = bloqueada(r)
              const elegida = elegidas.includes(id)
              const abierta = abiertas.includes(id)
              const alHacerClic = off ? undefined : rowDetail ? () => alternarAbierta(id) : onRowClick ? () => onRowClick(r) : undefined
              const movible = reorder && !off && (reorder.canMove?.(r) ?? true)
              const indice = filtradas.indexOf(r)
              const mover = (paso: number) => {
                const destino = filtradas[indice + paso]
                if (reorder && destino && (reorder.canMove?.(destino) ?? true)) reorder.onReorder(r, destino)
              }
              return (
                <div
                  key={id}
                  {...entra(id)}
                  className="border-t border-line-row"
                  onDragOver={reorder ? (e) => e.preventDefault() : undefined}
                  onDrop={reorder ? () => {
                    const origen = arrastrada.current
                    arrastrada.current = null
                    if (origen && origen !== r && (reorder.canMove?.(r) ?? true)) reorder.onReorder(origen, r)
                  } : undefined}
                >
                  <div
                    role="row"
                    aria-selected={selectable ? elegida : undefined}
                    aria-disabled={off || undefined}
                    aria-expanded={rowDetail ? abierta : undefined}
                    tabIndex={alHacerClic ? 0 : undefined}
                    onClick={alHacerClic ? (e) => { if (!(e.target as HTMLElement).closest('[role="separator"]')) alHacerClic() } : undefined}
                    onKeyDown={alHacerClic ? (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); alHacerClic() } } : undefined}
                    className={cn(
                      'group/fila relative flex items-center gap-3 px-4 transition-colors focus-visible:outline-none focus-visible:bg-surface-muted',
                      TABLA_TEXTO,
                      ALTO_FILA[density],
                      off ? 'text-ink-faint [&_*]:opacity-70' : elegida ? 'bg-dash-count-bg' : abierta ? 'bg-surface-subtle' : alHacerClic && cn('cursor-pointer', reorder && 'hover:bg-surface-muted'),
                    )}
                  >
                    {reorder && (
                      movible ? (
                        <button
                          type="button"
                          draggable
                          onDragStart={() => { arrastrada.current = r }}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); mover(e.key === 'ArrowUp' ? -1 : 1) }
                          }}
                          aria-label={`Reorder ${nombre(r)}. Drag, or use the up and down arrows.`}
                          className="flex w-5 shrink-0 cursor-grab justify-center rounded text-ink-faint hover:text-ink-muted focus-visible:outline-2 focus-visible:outline-dash-blue active:cursor-grabbing"
                        >
                          <GripVertical className="size-4" />
                        </button>
                      ) : <span className="w-5 shrink-0" aria-hidden />
                    )}
                    {rowDetail && <RowChevron open={abierta} />}
                    {selectable && (
                      <span onClick={(e) => e.stopPropagation()} className="flex">
                        <Checkbox on={elegida} onChange={() => alternar(id)} label={`Select ${nombre(r)}`} disabled={off} />
                      </span>
                    )}
                    {visiblesCols.map((c) => <div key={c.key} role="cell" inert={off || undefined} className={celda(c)} style={ancho(c)}>{c.cell(r)}</div>)}
                    {relleno}
                    {rowActions && (
                      <div
                        role="cell"
                        className={cn('flex w-14 shrink-0 justify-end', fijo && cn(fijo, FIJO_ALTO[density], 'items-center bg-surface',
                          elegida ? 'bg-dash-count-bg' : abierta ? 'bg-surface-subtle' : alHacerClic && 'group-hover/fila:bg-surface-muted group-focus-visible/fila:bg-surface-muted'))}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {off ? <span className="w-8" aria-hidden /> : <RowActionsMenu label={nombre(r)}>{rowActions(r)}</RowActionsMenu>}
                      </div>
                    )}
                  </div>
                  {/* Con la tabla más ancha que la vista, el detalle queda fijo en la parte que se ve (como en el Ledger). */}
                  {rowDetail && abierta && (
                    <div className="sticky left-0 w-[var(--tabla-visible,100%)] border-t border-line-soft bg-surface-subtle px-4 py-3 pl-11 text-[13px] text-ink-soft">{rowDetail(r)}</div>
                  )}
                </div>
              )
            })
          )}

          </div>
          {filtradas.length > 0 && !loading && !error && (
            <PieTabla
              /* Fijo al ancho que se ve: con la tabla más ancha que la pantalla (celular), Rows per page y el paginador no
                 quedan escondidos a la derecha del scroll. */
              className={cn('sticky left-0 w-[var(--tabla-visible,100%)]', llenar && 'lg:mt-auto')}
              desde={desde} hasta={hasta} total={filtradas.length}
              prefijo={selectable && elegidas.length > 0 ? `${elegidas.length} selected · ` : undefined}
              nota={filtradas.length !== rows.length ? `(filtered from ${rows.length})` : undefined}
              pagina={actual} paginas={paginas} onPagina={setPagina}
              filasPorPagina={pageSize} opciones={pageSizeOptions} onFilasPorPagina={(n) => { setPageSize(n); setPagina(1) }}
            >
              {resizable && anchos.avisando && (
                <span className="motion-safe:animate-[col-hint_2.4s_ease-in-out_both] hidden items-center gap-1.5 font-medium text-ink-faint lg:flex">
                  <MoveHorizontal className="size-3.5" /> Drag column edges to resize · double-click to reset
                </span>
              )}
              {resizable && anchos.hayCambios && (
                <button type="button" onClick={anchos.resetear} className="text-dash-blue hidden hover:underline lg:inline">Reset column widths</button>
              )}
            </PieTabla>
          )}
        </div>
      </div>
    </div>
  )
}

/** Filas por página de todas las tablas (tablas estandarizadas v2, 2026-11-24). */
export const FILAS_POR_PAGINA = [10, 25, 50]

/** El pie de toda tabla: a la izquierda "Showing 1 to 10 of 339 results" (siempre "results"); a la derecha "Rows per
    page" y el paginador, que sólo aparece con más de una página. Lo usan DataTable y las tablas propias (Ledger, Treatment
    Plan). Ver design-system.md (patrón de tablas). */
export function PieTabla({
  desde, hasta, total, pagina, paginas, onPagina, filasPorPagina, opciones = FILAS_POR_PAGINA, onFilasPorPagina,
  prefijo, nota, children, className,
}: {
  desde: number
  hasta: number
  total: number
  pagina: number
  paginas: number
  onPagina: (p: number) => void
  filasPorPagina?: number
  opciones?: number[]
  /** Sin esto no hay "Rows per page": la lista no se pagina. */
  onFilasPorPagina?: (n: number) => void
  /** Antes del "Showing…": "2 selected · ". */
  prefijo?: string
  /** Después del "Showing…", más tenue: "(filtered from 24)". */
  nota?: string
  /** Avisos a la izquierda, después del texto (el de las columnas que se arrastran). */
  children?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex min-h-[52px] flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line-row px-4 py-2', className)}>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-ink-muted">
        <span>
          {prefijo}Showing {desde} to {hasta} of {total} results
          {nota && <span className="font-medium text-ink-faint"> {nota}</span>}
        </span>
        {children}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {onFilasPorPagina && filasPorPagina !== undefined && (
          <label className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
            Rows per page:
            <select
              aria-label="Rows per page"
              value={filasPorPagina}
              onChange={(e) => onFilasPorPagina(Number(e.target.value))}
              className="h-7 rounded-md border border-line bg-surface px-2 text-[12px] font-normal text-ink focus:border-dash-blue focus:outline-none focus-visible:outline-2 focus-visible:outline-dash-blue"
            >
              {opciones.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        )}
        <Pagination pagina={pagina} paginas={paginas} onChange={onPagina} />
      </div>
    </div>
  )
}

/** Paginación de una tabla propia (las que no son DataTable): la página, las filas por página y lo que va al PieTabla.
    Al buscar o filtrar, quien la usa vuelve a la primera con `setPagina(1)`. */
export function usePaginas<T>(filas: T[], inicial = 10) {
  const [porPagina, setPorPagina] = useState(inicial)
  const [pagina, setPagina] = useState(1)
  const paginas = Math.max(1, Math.ceil(filas.length / porPagina))
  const actual = Math.min(pagina, paginas)
  const visibles = filas.slice((actual - 1) * porPagina, actual * porPagina)
  const desde = filas.length ? (actual - 1) * porPagina + 1 : 0
  return {
    visibles, pagina: actual, setPagina, porPagina,
    pie: {
      desde, hasta: desde ? desde + visibles.length - 1 : 0, total: filas.length,
      pagina: actual, paginas, onPagina: setPagina,
      filasPorPagina: porPagina, onFilasPorPagina: (n: number) => { setPorPagina(n); setPagina(1) },
    },
  }
}

/* Celdas que se repiten en las tablas de la app. */

/** La flecha de la fila que se despliega: primera columna, gira al abrir. La llevan todas las tablas con detalle por
    fila (DataTable, Ledger, Treatment Plan); una fila que navega o abre un drawer no. Ver design-system.md (2026-10-18). */
export function RowChevron({ open }: { open: boolean }) {
  return <ChevronRight aria-hidden className={cn('size-4 shrink-0 text-ink-faint transition-transform', open && 'rotate-90')} />
}

/** El Avatar (ui/avatar, 32px) y el nombre como link. Pacientes y equipo, igual. */
export function PersonCell({ name, initials, photo, to, onClick }: {
  name: string
  initials: string
  /** Si la persona tiene foto, va adentro del mismo avatar. */
  photo?: string
  to?: string
  onClick?: () => void
}) {
  const clase = cn(TABLA_LINK, 'text-[13px]')
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar initials={initials} photo={photo} />
      {to ? (
        <Link to={to} onClick={(e) => e.stopPropagation()} className={clase}>{name}</Link>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={clase}>{name}</button>
      ) : (
        /* Sin destino, el nombre es texto: a la ficha se entra por el ⋮ (Settings, 2026-11-18). */
        <span title={name} className="truncate text-[13px] text-ink">{name}</span>
      )}
    </span>
  )
}

/** Texto que se corta con "…" si no entra, con el texto completo al pasar el mouse. `strong` queda para el Builder: las
    tablas de la app no lo usan (patrón de tablas, design-system.md). */
export function TextCell({ children, strong }: { children: string; strong?: boolean }) {
  return <span title={children} className={cn('truncate', strong && 'font-medium text-ink')}>{children}</span>
}

/** Monto alineado a la derecha, con cifras de ancho fijo. */
export function AmountCell({ value }: { value: number }) {
  return <span className={cn('tabular-nums', value < 0 && 'text-dash-ok-fg')}>{value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</span>
}
