import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Archive, ArrowRight, BellDot, Calendar, CheckCheck, ChevronDown, ClipboardList, FileText, House, Languages, LogOut, Mail, MapPin,
  IdCard, PanelLeftClose, PanelLeftOpen, PanelTop, Phone, PersonStanding, type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ANCHO_PAGINA, CAJA_ICONO, CONTENEDOR_PAGINA, ICONO_DATO, ROTULO_DATO, TARJETA_PANEL } from '@/lib/estilos'
import { Deslizador, ResalteDeMenu, useHoverFluido, useIndicador } from '@/lib/movimiento'
import { Button } from '@/components/ui/button'
import { Drawer } from '@/components/ui/drawer'
import { haceCuanto } from '@/data/notificaciones'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'
import { aviso } from '@/components/ui/toaster'
import { NotificationBanner } from './NotificationBanner'

const BOTON_BARRA = 'relative shrink-0 rounded-md p-1 text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink'
const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue'

const EN_CAMPANA = 5

/** La campana de red-clone (layout/Topbar): las últimas, sin leer con punto y negrita, Mark all as read y "View all notifications". */
function Campana() {
  const navigate = useNavigate()
  const { notificaciones, marcarNotis } = usePortal()
  const sinLeer = notificaciones.filter((n) => n.estado === 'unread')
  const ultimas = [...notificaciones].sort((a, b) => a.hace - b.hace).slice(0, EN_CAMPANA)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={sinLeer.length ? `Notifications ${sinLeer.length} unread` : 'Notifications'} className={BOTON_BARRA}>
        <BellDot className="size-5" />
        <Globo n={sinLeer.length} texto={['unread notification', 'unread notifications']} aviso sinTooltip className="absolute -top-0.5 -right-0.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" collisionPadding={8} className="w-[360px] max-w-[calc(100vw-16px)] p-0">
        <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-2">
          <DropdownMenuLabel className="p-0 text-[13px] font-bold text-ink">
            Notifications {sinLeer.length > 0 && <span className="font-normal text-ink-muted">({sinLeer.length} unread)</span>}
          </DropdownMenuLabel>
          {sinLeer.length > 0 && (
            <Button variant="link" size="sm" onClick={() => marcarNotis(sinLeer.map((n) => n.id), 'read')}>
              <CheckCheck /> Mark all as read
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="revelar-items relative max-h-[380px] overflow-y-auto p-1">
          <ResalteDeMenu />
          {ultimas.length === 0 ? (
            <p className="px-2 py-6 text-center text-[13px] text-ink-faint">You&apos;re all caught up.</p>
          ) : ultimas.map((n) => (
            <DropdownMenuItem key={n.id} onSelect={() => { marcarNotis([n.id], 'read'); navigate(n.to) }} className="items-start gap-2.5 py-2.5 pl-1.5">
              <span aria-hidden className={cn('mt-3 size-2 shrink-0 rounded-full bg-dash-blue transition-[scale,opacity] duration-(--duracion-media) ease-fluido', n.estado !== 'unread' && 'scale-0 opacity-0')} />
              <span className={cn(CAJA_ICONO, 'size-8')}><n.icon className="size-4" /></span>
              <span className="min-w-0 flex-1 pt-1.5">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={cn('truncate text-[13px] leading-5 text-ink', n.estado === 'unread' ? 'font-semibold' : 'font-medium')}>{n.titulo}</span>
                  <span className="shrink-0 text-[11px] text-ink-faint">{haceCuanto(n.hace)}</span>
                </span>
                <span className={cn('block text-[12px] leading-snug', n.estado === 'unread' ? 'text-ink-medium' : 'text-ink-muted')}>{n.detalle}</span>
              </span>
            </DropdownMenuItem>
          ))}
        </div>
        <DropdownMenuSeparator className="m-0" />
        <DropdownMenuItem onSelect={() => navigate('/notifications')} className="m-1 justify-center gap-1.5 py-2 text-[13px] font-semibold text-dash-blue">
          View all notifications <ArrowRight className="size-3.5" />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Topbar() {
  const navigate = useNavigate()
  const { paciente, salir } = usePortal()
  return (
    <header className="h-16 shrink-0 border-b border-line-soft bg-surface">
      <div className={cn(ANCHO_PAGINA, 'flex h-full items-center gap-3 px-4 sm:px-6')}>
        <Link to="/" className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-dash-blue text-[13px] font-semibold text-white">{CLINICA.iniciales}</span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-sm font-bold text-ink">{CLINICA.nombre}</span>
            <span className="text-[11px] text-ink-muted">Patient Portal</span>
          </span>
        </Link>
        <TooltipProvider delayDuration={150}>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Campana />
            <PerfilCelular />
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label="Log out" onClick={() => { salir(); navigate('/login') }} className={cn(BOTON_BARRA, 'max-md:hidden')}>
                  <LogOut className="size-5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="bg-tooltip text-white">Log out</TooltipContent>
            </Tooltip>
            <div className="ml-1 flex h-[42px] items-center gap-2 border-l border-line pl-3 max-md:hidden sm:pl-[18px]">
              <span className="hidden flex-col items-end text-[11px] leading-[1.25] sm:flex">
                <span className="font-medium text-ink">{paciente.nombre}</span>
                <span className="font-semibold text-ink-muted">{paciente.numero}</span>
              </span>
              <Avatar initials={inicialesDe(paciente.nombre)} size={32} />
            </div>
          </div>
        </TooltipProvider>
      </div>
    </header>
  )
}

/** General y Contact: el InfoBlock del PatientSidePanel de red-clone, sin lápiz (el paciente sólo consulta). */
function InfoBlock({ title, items }: { title: string; items: { icon: LucideIcon; label: string; value: string }[] }) {
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between border-b border-line pb-1.5">
        <span className="text-[13px] font-semibold text-ink">{title}</span>
      </div>
      <dl className="mt-3 flex flex-col gap-3">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label}>
            <dt className={cn(ROTULO_DATO, 'flex items-center gap-2')}><Icon className={ICONO_DATO} /> {label}</dt>
            <dd className="mt-0.5 text-[13px] break-words text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/* Los ítems del menú del original (Overview, Documents, Questionnaires, Treatment Plans), sin contadores. */
const NAV: { label: string; icon: LucideIcon; to: string }[] = [
  { label: 'Overview', icon: PanelTop, to: '/' },
  { label: 'Documents', icon: FileText, to: '/documents' },
  { label: 'Questionnaires', icon: ClipboardList, to: '/questionnaires' },
  { label: 'Treatment plans', icon: Archive, to: '/treatments' },
]

/* Colapsado o no vive fuera de React, como en PatientSidePanel de red-clone: el panel se vuelve a montar al pasar por
   Questionnaire o un documento y con useState volvía a abrirse. */
let colapsadoGlobal = false
const oyentesColapso = new Set<() => void>()
function useColapso() {
  const [, redibujar] = useState(0)
  useEffect(() => {
    const f = () => redibujar((n) => n + 1)
    oyentesColapso.add(f)
    return () => { oyentesColapso.delete(f) }
  }, [])
  const alternar = () => { colapsadoGlobal = !colapsadoGlobal; oyentesColapso.forEach((f) => f()) }
  return [colapsadoGlobal, alternar] as const
}

/** El panel izquierdo del paciente de red-clone (PatientSidePanel): activo y hover se deslizan y colapsa a un riel de íconos. */
const datosDe = (paciente: ReturnType<typeof usePortal>['paciente']) => ({
  general: [
    { icon: PersonStanding, label: 'Gender', value: paciente.genero },
    { icon: Calendar, label: 'DOB', value: paciente.nacimiento },
    { icon: Languages, label: 'Language', value: paciente.idioma },
  ],
  contacto: [
    { icon: Phone, label: 'Phone', value: paciente.telefono },
    { icon: Mail, label: 'Email address', value: paciente.email },
    { icon: MapPin, label: 'Address', value: paciente.direccion },
  ],
})

/** Celular: el avatar abre el paciente (lo del panel izquierdo) y Log out, lejos de la campana (portal.md, "Celular (2)"). */
function PerfilCelular() {
  const navigate = useNavigate()
  const { paciente, salir } = usePortal()
  const [abierto, setAbierto] = useState(false)
  const { general, contacto } = datosDe(paciente)
  return (
    <>
      <button type="button" onClick={() => setAbierto(true)} className={cn('ml-1 rounded-full md:hidden', FOCO)}>
        <Avatar initials={inicialesDe(paciente.nombre)} size={32} />
        <span className="sr-only">Patient information</span>
      </button>
      <Drawer open={abierto} onClose={() => setAbierto(false)} title="Patient information"
        footer={<Button variant="secondary" onClick={() => { salir(); navigate('/login') }}><LogOut /> Log out</Button>}>
        <div className="flex items-center gap-3">
          <Avatar initials={inicialesDe(paciente.nombre)} size={56} />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <p className="truncate text-lg font-bold text-ink">{paciente.nombre}</p>
            <Pill tone="success">Active</Pill>
            <p className="text-[11px] text-ink-muted">{paciente.edad} years · {paciente.numero}</p>
          </div>
        </div>
        <InfoBlock title="General" items={general} />
        <InfoBlock title="Contact" items={contacto} />
      </Drawer>
    </>
  )
}

/* Celular: el menú pasa a una barra abajo, al alcance del pulgar, con lo pendiente de cada sección (portal.md, "Celular (2)"). */
const NAV_CELULAR: { label: string; icon: LucideIcon; to: string }[] = [
  { label: 'Home', icon: House, to: '/' },
  { label: 'Documents', icon: FileText, to: '/documents' },
  { label: 'Questionnaires', icon: ClipboardList, to: '/questionnaires' },
  { label: 'Plans', icon: Archive, to: '/treatments' },
]

function BarraInferior() {
  const { pathname } = useLocation()
  const p = usePortal()
  const pendientes: Record<string, number> = {
    '/documents': p.documentos.filter((d) => d.estado === 'Pending').length,
    '/questionnaires': p.cuestionarios.filter((q) => !p.avance(q.id).enviado).length,
    '/treatments': p.planes.filter((pl) => pl.casos.some((c) => c.estado === 'Pending')).length,
  }
  return (
    <nav aria-label="Patient portal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.06)] backdrop-blur md:hidden">
      <ul className="grid grid-cols-4">
        {NAV_CELULAR.map(({ label, icon: Icon, to }) => {
          const activo = to === '/' ? pathname === '/' : pathname.startsWith(to)
          const n = pendientes[to] ?? 0
          return (
            <li key={to}>
              <Link to={to} aria-current={activo ? 'page' : undefined}
                className={cn('flex h-16 flex-col-reverse items-center justify-center gap-1 text-[11px] font-medium transition-colors', FOCO, activo ? 'text-dash-blue' : 'text-ink-muted')}>
                {/* El nombre va primero en el DOM (se ve abajo) para que se lea "Documents 2 pending" (WCAG 2.5.3). */}
                {label}
                <span className={cn('relative flex h-7 w-14 items-center justify-center rounded-full transition-colors duration-(--duracion-media)', activo && 'bg-dash-count-bg')}>
                  <Icon className="size-5" />
                  <Globo n={n} texto={['pending', 'pending']} aviso sinTooltip className="absolute -top-1 right-1" />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function PatientPanel() {
  const { paciente } = usePortal()
  const { pathname } = useLocation()
  const [colapsado, alternar] = useColapso()
  // El fade de `aparecer` sólo al colapsar o expandir, no al cambiar de sección (como red-clone).
  const [alterno, setAlterno] = useState(false)
  const [datos, setDatos] = useState(false)
  const lista = useRef<HTMLElement>(null)
  const indicador = useIndicador(lista, '[aria-current="page"]', `${pathname}${colapsado}`)
  const hover = useHoverFluido(lista, '[data-fluido]')
  const sobreActivo = !!hover.resaltado.current?.matches('[aria-current="page"]')
  const { general, contacto } = datosDe(paciente)
  /* Tooltip sólo colapsado: expandido el ítem ya dice qué es. */
  const conTooltip = (texto: string, hijo: React.ReactNode) => colapsado ? (
    <Tooltip>
      <TooltipTrigger asChild>{hijo}</TooltipTrigger>
      <TooltipContent side="right" className="bg-tooltip text-white">{texto}</TooltipContent>
    </Tooltip>
  ) : hijo

  return (
    <TooltipProvider delayDuration={150}>
    <aside data-alterno={alterno || undefined} className={cn('panel-paciente', TARJETA_PANEL, 'w-full p-4 max-md:hidden lg:shrink-0 lg:self-stretch lg:transition-[width,padding] lg:duration-(--duracion-lenta) lg:ease-fluido', colapsado ? 'lg:w-[60px] lg:p-2' : 'lg:w-[218px]')}>
      <button
        type="button"
        onClick={() => { setAlterno(true); alternar() }}
        aria-label={colapsado ? 'Expand patient menu' : 'Collapse patient menu'}
        className={cn('hidden rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink lg:mb-2 lg:flex lg:size-9 lg:items-center lg:justify-center', FOCO, colapsado ? 'lg:mx-auto' : 'lg:ml-auto')}
      >
        {colapsado ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
      </button>

      <div className={cn('flex items-center gap-3 lg:flex-col lg:gap-1.5', colapsado && 'lg:gap-0')}>
        {/* Colapsado, el "Active" pasa a un punto verde sobre el avatar, con el nombre y la edad en el tooltip. */}
        <div className="relative">
          <Avatar initials={inicialesDe(paciente.nombre)} size={62} className={cn(colapsado && 'lg:size-9 lg:text-[13px]')} />
          {colapsado && conTooltip(`${paciente.nombre} · Active · ${paciente.edad} years`, (
            <span tabIndex={0} role="img" aria-label={`${paciente.nombre}, Active, ${paciente.edad} years`} className="absolute right-0 bottom-0 hidden size-3 rounded-full border-2 border-surface bg-green lg:block" />
          ))}
        </div>
        <div className={cn('aparecer flex min-w-0 flex-col items-start gap-1.5 lg:items-center', colapsado && 'lg:hidden')}>
          <p className="truncate text-lg font-bold text-ink">{paciente.nombre}</p>
          <Pill tone="success">Active</Pill>
          <p className="text-[11px] text-ink-muted">{paciente.edad} years</p>
        </div>
      </div>

      <div className="relative mt-3 lg:mt-0">
        <nav ref={lista} {...hover.handlers} aria-label="Patient portal" className={cn('relative -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 max-sm:mx-0 max-sm:grid max-sm:grid-cols-2 max-sm:overflow-visible max-sm:px-0 max-sm:pb-0 lg:mx-0 lg:mt-3 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0', colapsado && 'lg:mt-2 lg:items-center lg:gap-1')}>
          <Deslizador estado={{ ...hover.estado, visible: hover.estado.visible && !sobreActivo }} className="rounded-md bg-surface-muted max-lg:hidden" />
          <Deslizador estado={indicador} velocidad="lenta" className="rounded-md bg-dash-blue max-lg:hidden" />
          {NAV.map(({ label, icon: Icon, to }) => {
            // Activo calculado acá y no con la función de NavLink: el Slot del tooltip no la sabe mezclar.
            const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to)
            return (
            <div key={to} className="contents">
              {conTooltip(label, (
                <Link
                  to={to}
                  data-fluido
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={colapsado ? label : undefined}
                  className={cn(
                    'relative flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 max-sm:h-10 max-sm:min-w-0 text-left text-[13px] font-medium whitespace-nowrap transition-colors duration-(--duracion-media)',
                    FOCO,
                    'lg:h-auto lg:shrink lg:gap-2.5 lg:rounded-md lg:border-0 lg:px-2.5 lg:py-2 lg:text-xs',
                    colapsado && 'lg:size-9 lg:justify-center lg:gap-0 lg:p-0',
                    isActive
                      ? 'border-dash-blue bg-dash-blue text-white lg:border-transparent lg:bg-transparent'
                      : 'border-line bg-surface text-ink hover:bg-surface-muted lg:border-transparent lg:bg-transparent lg:hover:bg-transparent',
                  )}
                >
                  <Icon className={cn('size-4 shrink-0 lg:size-3.5', colapsado && 'lg:size-4')} />
                  <span className={cn('aparecer max-sm:truncate', colapsado && 'lg:hidden')}>{label}</span>
                </Link>
              ))}
            </div>
            )
          })}
        </nav>
        <span aria-hidden className="pointer-events-none absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-surface to-transparent max-sm:hidden lg:hidden" />
      </div>

      {/* Colapsado, General y Contact se leen desde un popover (el IdCard de red-clone). */}
      {colapsado && (
        <div className="aparecer mt-2 hidden flex-col items-center lg:flex">
          <Popover>
            <PopoverTrigger aria-label="Patient information" className={cn('flex size-9 items-center justify-center rounded-md text-ink hover:bg-surface-muted', FOCO)}>
              <IdCard className="size-4" />
            </PopoverTrigger>
            <PopoverContent side="right" align="start" onOpenAutoFocus={(e) => e.preventDefault()} className="w-64 p-4">
              <InfoBlock title="General" items={general} />
              <InfoBlock title="Contact" items={contacto} />
            </PopoverContent>
          </Popover>
        </div>
      )}

      <button
        type="button"
        onClick={() => setDatos((v) => !v)}
        aria-expanded={datos}
        className={cn('mt-3 flex h-9 w-full items-center gap-1.5 rounded-md px-1 text-[13px] font-semibold text-ink hover:bg-surface-muted lg:hidden', FOCO)}
      >
        Patient information
        <ChevronDown aria-hidden className={cn('size-4 text-ink-muted transition-transform', datos && 'rotate-180')} />
      </button>
      <div className={cn('aparecer gap-x-6 sm:grid-cols-2 lg:grid lg:grid-cols-1', datos ? 'grid' : 'hidden', colapsado && 'lg:hidden')}>
        <InfoBlock title="General" items={general} />
        <InfoBlock title="Contact" items={contacto} />
      </div>
    </aside>
    </TooltipProvider>
  )
}

/** El banner de tareas de la app madre (AppShell de red-clone), debajo del topbar en todas las pantallas. */
function BannerTareas() {
  const { tareas, ocultarDelBanner } = usePortal()
  const [cursor, setCursor] = useState(0)
  return (
    <NotificationBanner
      interior={cn(ANCHO_PAGINA, 'px-4 sm:px-6')} items={tareas} cursor={Math.min(cursor, Math.max(0, tareas.length - 1))} onCursor={setCursor}
      onOcultar={(id) => { ocultarDelBanner(id); setCursor((c) => Math.min(c, Math.max(0, tareas.length - 2))); aviso.info('Moved to notifications.') }}
    />
  )
}

export function PortalShell() {
  const { sesion } = usePortal()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (!sesion) return <Navigate to="/login" replace />
  /* El detalle de un documento ocupa la pantalla entera, sin el panel (como el visor del original). */
  const completa = /^\/(documents|treatments)\/.+/.test(pathname)
  return (
    <div className="flex min-h-svh flex-col bg-page-background">
      <a href="#contenido" className="sr-only z-[70] rounded-md bg-dash-blue px-4 py-2.5 text-[13px] font-semibold text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-3">Skip to main content</a>
      <Topbar />
      {/* En el celular el banner lo reemplaza "Needs your attention" del Home. */}
      <div className="max-md:hidden"><BannerTareas /></div>
      <main id="contenido" tabIndex={-1} className={cn('revelar flex-1 outline-none', !completa && 'max-md:pb-[calc(5rem+env(safe-area-inset-bottom))]')}>
        {completa ? <Outlet /> : (
          <div className={cn(CONTENEDOR_PAGINA, 'flex flex-col gap-5 lg:flex-row')}>
            <PatientPanel />
            <div className="min-w-0 flex-1"><Outlet /></div>
          </div>
        )}
      </main>
      {!completa && <BarraInferior />}
    </div>
  )
}
