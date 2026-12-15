import { useEffect, useState } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { Archive, BellDot, ClipboardList, FileText, House, IdCard, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useMedia } from '@/lib/media'
import { ANCHO_PAGINA, CONTENEDOR_PAGINA } from '@/lib/estilos'
import { Globo } from '@/components/ui/globo'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'
import { IconoAccesibilidad, PanelAccesibilidad } from '@/components/accesibilidad/PanelAccesibilidad'

const BOTON_BARRA = 'relative shrink-0 rounded-md p-1 text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white'
const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue'

/** La campana abre directo la pantalla de Notifications, en todos los anchos (portal.md, "Celular (22)" e "Igualar (3)"). */
function Campana() {
  const { notificaciones } = usePortal()
  const sinLeer = notificaciones.filter((n) => n.estado === 'unread')
  return (
    <Link to="/notifications" aria-label={sinLeer.length ? `Notifications ${sinLeer.length} unread` : 'Notifications'} className={BOTON_BARRA}>
      <BellDot className="size-5" /><Globo n={sinLeer.length} texto={['unread notification', 'unread notifications']} aviso sinTooltip className="absolute -top-0.5 -right-0.5" />
    </Link>
  )
}

/* El menú del celular: barra de abajo (también en tablet, donde arriba no entran); desde 1024 las mismas pestañas en la barra azul (portal.md, "Celular (2)", "(11)", "Igualar (3)" y "(4)"). */
const NAV: { label: string; icon: LucideIcon; to: string; centro?: boolean }[] = [
  { label: 'Home', icon: House, to: '/' },
  { label: 'Documents', icon: FileText, to: '/documents' },
  { label: 'Patient', icon: IdCard, to: '/more', centro: true },
  { label: 'Questionnaires', icon: ClipboardList, to: '/questionnaires' },
  { label: 'Plans', icon: Archive, to: '/treatments' },
]
const esActivo = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname.startsWith(to))

/* El topbar va siempre azul; en el Home sigue en la banda del saludo (portal.md, "Celular (15)", "(19)" e "Igualar (3)"). */
function Topbar() {
  const { pathname } = useLocation()
  const [accesibilidad, setAccesibilidad] = useState(false)
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--color-dash-blue').trim())
  }, [])
  return (
    <header className="h-16 shrink-0 bg-dash-blue">
      <div className={cn(ANCHO_PAGINA, 'flex h-full items-center gap-3 px-4 sm:px-6')}>
        <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-white">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[13px] font-semibold text-dash-blue">{CLINICA.iniciales}</span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-bold text-white">{CLINICA.nombre}</span>
            <span className="text-[11px] text-white/80">Patient Portal</span>
          </span>
        </Link>
        <nav aria-label="Patient portal" className="ml-6 flex h-full items-stretch gap-1 max-lg:hidden">
          {NAV.map(({ label, icon: Icon, to }) => {
            const activo = esActivo(to, pathname)
            return (
              <Link key={to} to={to} aria-current={activo ? 'page' : undefined}
                className={cn('relative flex items-center gap-2 px-3 text-[13px] whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white',
                  'after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-full after:bg-white after:transition-opacity',
                  activo ? 'font-bold text-white' : 'font-medium text-white/80 after:opacity-0 hover:text-white')}>
                <Icon className="size-4" strokeWidth={activo ? 2.25 : 2} aria-hidden />{label}
              </Link>
            )
          })}
        </nav>
        <TooltipProvider delayDuration={150}>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Panel Accessibility, al lado de la campana (portal.md, 4g). */}
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label="Accessibility" aria-haspopup="dialog" onClick={() => setAccesibilidad(true)} className={BOTON_BARRA}>
                  <IconoAccesibilidad className="size-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="bg-tooltip text-white">Accessibility</TooltipContent>
            </Tooltip>
            <Campana />
          </div>
        </TooltipProvider>
        <PanelAccesibilidad open={accesibilidad} onClose={() => setAccesibilidad(false)} />
      </div>
    </header>
  )
}

function BarraInferior() {
  const { pathname } = useLocation()
  return (
    <nav aria-label="Patient portal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur lg:hidden">
      <ul className="grid grid-cols-5">
        {NAV.map(({ label, icon: Icon, to, centro }) => {
          const activo = esActivo(to, pathname)
          return (
            <li key={to}>
              <Link to={to} aria-current={activo ? 'page' : undefined}
                className={cn('flex h-16 flex-col-reverse items-center justify-center gap-0.5 text-[10.5px] tracking-tight whitespace-nowrap transition-colors', FOCO, activo ? 'font-bold text-dash-blue' : 'font-medium text-ink-muted')}>
                {/* La activa: negrita y un punto abajo (portal.md, "Celular (5)"). Sin globos de pendientes (portal.md, "Celular (14)"). */}
                <span aria-hidden className={cn('size-1 rounded-full bg-current transition-opacity', !activo && 'opacity-0')} />
                {label}
                {centro ? (
                  <span className="relative -mt-7 mb-0.5 flex size-14 items-center justify-center rounded-full border-4 border-surface bg-dash-blue text-white shadow-[0_4px_12px_rgb(0_0_0/0.18)]">
                    <Icon className="size-6" />
                  </span>
                ) : (
                  <span className="relative mb-0.5 flex h-7 w-10 items-center justify-center">
                    <Icon className="size-5" strokeWidth={activo ? 2.25 : 2} />
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function PortalShell() {
  const { sesion } = usePortal()
  const { pathname } = useLocation()
  const escritorio = useMedia('(min-width: 1024px)')
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (!sesion) return <Navigate to="/login" replace />
  /* El detalle de un documento ocupa la pantalla entera, sin la barra de abajo (como el visor del original); en escritorio
     va dentro de la página, al lado de la lista (portal.md, "Escritorio en una página (3)"). */
  const completa = (!escritorio && /^\/(documents|treatments)\/.+/.test(pathname)) || /^\/appointments/.test(pathname)
  return (
    <div className="flex min-h-svh flex-col bg-page-background">
      <a href="#contenido" className="sr-only z-[70] rounded-md bg-dash-blue px-4 py-2.5 text-[13px] font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-3">Skip to main content</a>
      <Topbar />
      <main id="contenido" tabIndex={-1} className={cn('revelar flex-1 outline-none', !completa && 'max-lg:pb-[calc(5rem+env(safe-area-inset-bottom))]')}>
        {completa ? <Outlet /> : (
          /* Sin panel del paciente: sus datos viven en la pestaña Patient (portal.md, "Igualar (3)"). */
          <div className={CONTENEDOR_PAGINA}><Outlet /></div>
        )}
      </main>
      {!completa && <BarraInferior />}
    </div>
  )
}
