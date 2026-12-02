import { useEffect, useRef } from 'react'
import { NavLink, useLocation, useSearchParams } from 'react-router-dom'
import { Archive, BellDot, ClipboardList, FileText, GalleryVerticalEnd, PanelLeftClose, PanelLeftOpen, PanelTop, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Deslizador, useHoverFluido, useIndicador } from '@/lib/movimiento'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

/* Opción con el menú común de la app (Julián, 2026-12-02): el rail de layout/Sidebar de red-clone con los ítems del
   portal, sin Settings. Se elige con ?menu=app y se vuelve con ?menu=portal. Ver design-reference/portal.md. */

const CLAVE = 'portal-menu'
const leer = () => { try { return localStorage.getItem(CLAVE) } catch { return null } }
const guardar = (v: string) => { try { localStorage.setItem(CLAVE, v) } catch { /* sin storage */ } }

/** true si se eligió el menú de la app; ?menu= lo cambia y queda guardado. */
export function useMenuApp() {
  const [params] = useSearchParams()
  const pedido = params.get('menu')
  useEffect(() => { if (pedido === 'app' || pedido === 'portal') guardar(pedido) }, [pedido])
  return (pedido ?? leer()) === 'app'
}

const BOTON_LOGO = 'flex size-8 shrink-0 items-center justify-center rounded-md text-white transition-colors outline-none hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/70'

export const NAV_APP: { to: string; label: string; icon: LucideIcon; end?: boolean }[] = [
  { to: '/', label: 'Overview', icon: PanelTop, end: true },
  { to: '/documents', label: 'Documents', icon: FileText },
  { to: '/questionnaires', label: 'Questionnaires', icon: ClipboardList },
  { to: '/treatments', label: 'Treatment plans', icon: Archive },
  { to: '/notifications', label: 'Notifications', icon: BellDot },
]

function ConTooltip({ label, mostrar, children }: { label: string; mostrar: boolean; children: React.ReactElement }) {
  if (!mostrar) return children
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={10} className="bg-tooltip text-white">{label}</TooltipContent>
    </Tooltip>
  )
}

/** El rail de red-clone: 58 px colapsado, 176 expandido, bloque del logo en azul oscuro que colapsa y expande. */
export function RailApp({ expanded, onClose, onToggle }: { expanded: boolean; onClose: () => void; onToggle: () => void }) {
  const { pathname } = useLocation()
  const activa = (to: string, end?: boolean) => pathname === to || (!end && pathname.startsWith(to) && pathname.charAt(to.length) === '/')
  const lista = useRef<HTMLElement>(null)
  const indicador = useIndicador(lista, '[aria-current="page"]', `${pathname}${expanded}`)
  const hover = useHoverFluido(lista, '[data-fluido]')
  const sobreActivo = !!hover.resaltado.current?.matches('[aria-current="page"]')

  return (
    <TooltipProvider delayDuration={100}>
      {expanded && <div onClick={onClose} className="fixed inset-x-0 top-16 bottom-0 z-40 bg-black/40 md:hidden" aria-hidden />}
      <aside
        className={cn(
          'flex flex-col bg-surface transition-[width,transform] duration-200 max-md:h-[calc(100svh-4rem)] md:h-svh',
          'fixed top-16 left-0 z-50 w-[234px] md:top-0',
          expanded ? 'translate-x-0' : '-translate-x-full',
          'md:sticky md:z-40 md:shrink-0 md:translate-x-0',
          expanded ? 'md:w-[176px]' : 'md:w-[58px]',
        )}
      >
        <div className={cn('flex h-16 shrink-0 items-center gap-3 bg-dash-blue-hover px-6 text-white max-md:hidden', expanded ? '' : 'md:justify-center md:px-0')}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" onClick={onToggle} aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={expanded} className={cn(BOTON_LOGO, 'group relative', expanded && '-mx-2')}>
                <GalleryVerticalEnd className="size-4 group-hover:opacity-0 group-focus-visible:opacity-0" />
                {expanded
                  ? <PanelLeftClose className="absolute size-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  : <PanelLeftOpen className="absolute size-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />}
              </button>
            </TooltipTrigger>
            <TooltipContent side={expanded ? 'bottom' : 'right'} sideOffset={10} className="bg-tooltip text-white">{expanded ? 'Collapse sidebar' : 'Expand sidebar'}</TooltipContent>
          </Tooltip>
          <span className={cn('text-sm font-semibold', expanded ? '' : 'md:hidden')}>Confidentally</span>
        </div>

        <nav ref={lista} {...hover.handlers} aria-label="Patient portal" className={cn('relative flex flex-col gap-1 pt-6', expanded ? '' : 'md:items-center md:gap-[18px]')}>
          <Deslizador estado={{ ...hover.estado, visible: hover.estado.visible && !sobreActivo }} className="rounded-md bg-surface-muted" />
          <Deslizador estado={indicador} velocidad="lenta" className="rounded-md bg-dash-blue" />
          {NAV_APP.map(({ to, label, icon: Icon, end }) => (
            <ConTooltip key={to} label={label} mostrar={!expanded}>
              <NavLink
                to={to} end={end} aria-label={label} data-fluido
                className={cn(
                  'relative mx-3 flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-(--duracion-media)',
                  expanded ? '' : 'md:mx-0 md:size-8 md:justify-center md:px-0 md:py-0',
                  activa(to, end) ? 'text-white' : 'text-dash-muted',
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className={cn(expanded ? '' : 'md:hidden')}>{label}</span>
              </NavLink>
            </ConTooltip>
          ))}
        </nav>
      </aside>
    </TooltipProvider>
  )
}
