import { Fragment, type ReactNode } from 'react'
import { MoreVertical, type LucideIcon } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { ICONO_SUELTO } from '@/lib/estilos'
import { cn } from '@/lib/utils'

/* El ⋮ de acciones, igual en toda la app: mismo botón, título "Actions", ítems de 13 px con ícono gris de 16 px y ancho
   mínimo de 200 px; hover gris azulado y, en los rojos, rosado (README, "menú ⋮ estándar" y "botoneras", 2026-12-01). */

const ITEMS =
  '[&_[data-slot=dropdown-menu-item]]:gap-2 [&_[data-slot=dropdown-menu-item]]:text-[13px] ' +
  '[&_[data-slot=dropdown-menu-item]_svg]:size-4 [&_[data-slot=dropdown-menu-item]:not([data-variant=destructive],[aria-disabled=true])_svg]:text-ink-muted ' +
  '[&_[data-slot=dropdown-menu-item]:not([aria-disabled=true])]:focus:bg-accent [&_[data-slot=dropdown-menu-item][data-variant=destructive]]:focus:bg-dash-bad-bg'

export function RowActionsMenu({
  label, className, abierto, onOpenChange, children,
}: {
  label: string
  className?: string
  /** Sólo para las stories: deja el menú abierto y sin bloquear la página. */
  abierto?: boolean
  /** Avisa al abrir y cerrar: el Ledger apaga el tooltip de la fila mientras tanto. */
  onOpenChange?: (open: boolean) => void
  children: ReactNode
}) {
  return (
    <DropdownMenu onOpenChange={onOpenChange} {...(abierto ? { open: true, modal: false } : {})}>
      {/* Abierto, el ⋮ queda marcado: se sabe de qué fila es el menú (relationships.md, 2026-11-12). */}
      <DropdownMenuTrigger aria-label={`Actions for ${label}`} className={cn(ICONO_SUELTO, 'data-[state=open]:bg-surface-muted', className)}>
        <MoreVertical className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn('w-max max-w-[280px] min-w-[200px]', ITEMS)}>
        <DropdownMenuLabel className="text-[12px] font-semibold text-ink">Actions</DropdownMenuLabel>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Subtítulo de un grupo cuando el menú tiene más de uno (Case / Treatment, Phase, Estimation details). */
export function RowActionsGroup({ children }: { children: ReactNode }) {
  return <DropdownMenuLabel className="text-[12px] font-semibold text-ink">{children}</DropdownMenuLabel>
}

/** Cuando el ⋮ no tiene nada para ofrecer en ese estado: lo dice en vez de abrir un menú vacío. */
export function RowActionsEmpty({ children }: { children: ReactNode }) {
  return <p className="px-1.5 pb-1.5 text-[12px] text-ink-muted italic">{children}</p>
}

/* Los bloques del ⋮ por la etiqueta (README, "botoneras por entidad y estado", 2026-12-01): acceso, avanzar (en Condition,
   los resultados que la cierran van en un segundo bloque), cerrar (rojo, Cancel último) y borrar (Remove antes que Delete). */
const ACCESO = /^(Edit|Duplicate|Compare fees|Manage licenses|Enable clinical|Disable clinical|View history)\b/
const RESULTADO = /^(Treated|Treated externally|No treatment needed|Patient declined)$/
const CIERRA = /^(Discard|Discontinue|Expire|Reject|No-show|Terminate|Cancel)\b/
const BORRA = /^(Remove|Delete)\b/

export function bloqueDe(label: string): 0 | 1 | 2 | 3 | 4 {
  return BORRA.test(label) ? 4 : CIERRA.test(label) ? 3 : ACCESO.test(label) ? 0 : RESULTADO.test(label) ? 2 : 1
}
/** Rojo: cerrar en un estado terminal negativo, y Delete. Remove sólo desvincula. */
export const esRoja = (label: string) => bloqueDe(label) === 3 || /^Delete\b/.test(label)

/** Las acciones en sus bloques, cada uno tras una línea; dentro de cada bloque, el orden en que llegan. */
export function porGrupo<T>(lista: T[], label: (x: T) => string): T[][] {
  const peso = (x: T) => bloqueDe(label(x)) * 10 + (/^(Cancel|Delete)\b/.test(label(x)) ? 1 : 0)
  const ordenada = lista.map((x, i) => ({ x, i })).sort((a, b) => peso(a.x) - peso(b.x) || a.i - b.i).map((o) => o.x)
  return [0, 1, 2, 3, 4].map((b) => ordenada.filter((x) => bloqueDe(label(x)) === b)).filter((g) => g.length > 0)
}

/** `motivo`: válida en el estado pero le falta una condición; queda gris y el tooltip dice cuál. */
export type ItemMenu = { label: string; icon: LucideIcon; onSelect?: () => void; disabled?: boolean; motivo?: string }

/** Un ítem que se puede enfocar para leer su tooltip, pero no hace nada. */
export function ItemBloqueado({ label, icon: Icono, motivo }: { label: string; icon: LucideIcon; motivo: string }) {
  return (
    <TooltipProvider delayDuration={100}>
    <Tooltip>
      <TooltipTrigger asChild>
        <DropdownMenuItem aria-disabled onSelect={(e) => e.preventDefault()} className="cursor-not-allowed gap-2 text-[13px] text-ink-faint focus:bg-transparent! focus:text-ink-faint! focus:**:text-ink-faint!">
          <Icono className="size-4 text-ink-faint!" /> {label}
        </DropdownMenuItem>
      </TooltipTrigger>
      <TooltipContent side="left" className="max-w-[260px] bg-tooltip leading-snug text-white">{motivo}</TooltipContent>
    </Tooltip>
    </TooltipProvider>
  )
}

/** Los ítems de un ⋮ simple, ya agrupados, con sus líneas y el rojo que les toca. Vacío: "No actions available". */
export function RowActionsItems({ items }: { items: ItemMenu[] }) {
  if (!items.length) return <RowActionsEmpty>No actions available</RowActionsEmpty>
  return porGrupo(items, (x) => x.label).map((g, i) => (
    <Fragment key={i}>
      {i > 0 && <DropdownMenuSeparator />}
      {g.map((x) => x.motivo ? <ItemBloqueado key={x.label} label={x.label} icon={x.icon} motivo={x.motivo} /> : (
        <DropdownMenuItem key={x.label} variant={esRoja(x.label) ? 'destructive' : 'default'} disabled={x.disabled} onSelect={x.onSelect}>
          <x.icon /> {x.label}
        </DropdownMenuItem>
      ))}
    </Fragment>
  ))
}
