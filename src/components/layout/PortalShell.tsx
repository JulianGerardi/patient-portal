import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell, CalendarCheck, CalendarDays, Check, ChevronDown, ClipboardList, FileSignature, FileText, Languages, LogOut, Mail,
  MapPin, PanelTop, Phone, PersonStanding, Calendar, Archive, ChevronRight, type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ANCHO_PAGINA, CAJA_ICONO, CONTENEDOR_PAGINA, ICONO_DATO, ROTULO_DATO, SELECCIONADO, TARJETA_PANEL } from '@/lib/estilos'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { usePendientes, usePortal } from '@/data/store'
import { CLINICA, CUENTA, fecha } from '@/data/portal'

const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue'

/** La campana: lo que el paciente tiene por hacer, cada cosa con su atajo (en el original sólo decía "Review and sign"). */
function Campana() {
  const navigate = useNavigate()
  const { docs, turnos, planes, cuestionarios, total } = usePendientes()
  const filas: { icon: LucideIcon; titulo: string; detalle: string; to: string }[] = [
    ...turnos.map((t) => ({ icon: CalendarCheck, titulo: 'Confirm your appointment', detalle: `${t.motivo} · ${fecha(t.fecha)}`, to: '/appointments' })),
    ...docs.map((d) => ({ icon: FileSignature, titulo: 'Review and sign', detalle: d.nombre, to: `/documents/${d.id}` })),
    ...planes.map((p) => ({ icon: Archive, titulo: 'Treatment plan ready for review', detalle: p.nombre, to: `/treatments/${p.id}` })),
    ...cuestionarios.map((q) => ({ icon: ClipboardList, titulo: 'Complete a questionnaire', detalle: q.nombre, to: `/questionnaires?q=${q.id}` })),
  ]
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={`To do (${total})`} className="relative shrink-0 rounded-md p-1.5 text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink">
        <Bell className="size-5" />
        <Globo n={total} texto={['thing to do', 'things to do']} aviso sinTooltip className="absolute -top-0.5 -right-0.5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[360px] p-0">
        <div className="px-3 pt-2.5 pb-2">
          <DropdownMenuLabel className="p-0 text-[13px] font-bold text-ink">
            To do {total > 0 && <span className="font-normal text-ink-muted">({total})</span>}
          </DropdownMenuLabel>
        </div>
        <DropdownMenuSeparator className="m-0" />
        <div className="revelar-items max-h-[380px] overflow-y-auto p-1">
          {filas.length === 0 ? (
            <p className="px-2 py-6 text-center text-[13px] text-ink-faint">You&apos;re all caught up.</p>
          ) : filas.map((f) => (
            <DropdownMenuItem key={f.to + f.detalle} onSelect={() => navigate(f.to)} className="items-start gap-2.5 py-2.5 pl-1.5">
              <span className={cn(CAJA_ICONO, 'size-8')}><f.icon className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">{f.titulo}</span>
                <span className="block truncate text-[11px] text-ink-muted">{f.detalle}</span>
              </span>
              <ChevronRight className="mt-2 size-4 text-ink-muted" />
            </DropdownMenuItem>
          ))}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Cuenta() {
  const navigate = useNavigate()
  const { paciente, pacientes, elegirPaciente, salir } = usePortal()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-1 py-0.5 transition-colors hover:bg-surface-muted">
        <Avatar initials={inicialesDe(paciente.nombre)} size={32} />
        <span className="hidden flex-col items-start text-[11px] leading-[1.25] sm:flex">
          <span className="font-medium text-ink">{paciente.nombre}</span>
          <span className="font-semibold text-ink-muted">{paciente.numero}</span>
        </span>
        <ChevronDown className="hidden size-3.5 shrink-0 text-ink-muted sm:block" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[260px]">
        <DropdownMenuLabel className="text-[11px] font-semibold text-ink-muted">Signed in as {CUENTA.email}</DropdownMenuLabel>
        {pacientes.length > 1 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-[13px] font-bold text-ink">Viewing</DropdownMenuLabel>
            {pacientes.map((p) => (
              <DropdownMenuItem key={p.id} onSelect={() => { elegirPaciente(p.id); navigate('/') }} className="gap-2.5 py-2 text-[13px]">
                <Avatar initials={inicialesDe(p.nombre)} size={24} />
                <span className="flex-1">{p.nombre}<span className="block text-[11px] text-ink-muted">{p.relacion === 'Self' ? 'You' : p.relacion}</span></span>
                {p.id === paciente.id && <Check className="size-4 text-dash-blue" />}
              </DropdownMenuItem>
            ))}
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => { window.location.href = `tel:${CLINICA.telefono}` }} className="gap-2.5 py-2 text-[13px]">
          <Phone className="size-4 shrink-0" /> Call the clinic
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => { salir(); navigate('/login') }} className="gap-2.5 py-2 text-[13px]">
          <LogOut className="size-4 shrink-0" /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function Topbar() {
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
        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <Campana />
          <div className="flex h-[42px] items-center border-l border-line pl-3 sm:pl-[18px]">
            <Cuenta />
          </div>
        </div>
      </div>
    </header>
  )
}

function Dato({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div>
      <dt className={cn(ROTULO_DATO, 'flex items-center gap-2')}><Icon className={ICONO_DATO} /> {label}</dt>
      <dd className="mt-0.5 text-[13px] break-words text-ink">{value}</dd>
    </div>
  )
}

/** El panel izquierdo del paciente de red-clone (PatientSidePanel), sin edición: el paciente sólo consulta sus datos. */
function PatientPanel() {
  const { paciente } = usePortal()
  const { docs, turnos, planes, cuestionarios } = usePendientes()
  const [datos, setDatos] = useState(false)
  const NAV: { label: string; icon: LucideIcon; to: string; n?: number; texto?: [string, string] }[] = [
    { label: 'Overview', icon: PanelTop, to: '/' },
    { label: 'Appointments', icon: CalendarDays, to: '/appointments', n: turnos.length, texto: ['to confirm', 'to confirm'] },
    { label: 'Documents', icon: FileText, to: '/documents', n: docs.length, texto: ['to sign', 'to sign'] },
    { label: 'Questionnaires', icon: ClipboardList, to: '/questionnaires', n: cuestionarios.length, texto: ['to complete', 'to complete'] },
    { label: 'Treatment plans', icon: Archive, to: '/treatments', n: planes.length, texto: ['to review', 'to review'] },
  ]
  return (
    <aside className={cn(TARJETA_PANEL, 'w-full p-4 lg:w-[218px] lg:shrink-0 lg:self-start')}>
      <div className="flex items-center gap-3 lg:flex-col lg:gap-1.5">
        <Avatar initials={inicialesDe(paciente.nombre)} size={62} />
        <div className="flex min-w-0 flex-col items-start gap-1.5 lg:items-center">
          <p className="truncate text-lg font-bold text-ink">{paciente.nombre}</p>
          <Pill tone="success">Active</Pill>
          <p className="text-[11px] text-ink-muted">{paciente.edad} years · {paciente.numero}</p>
        </div>
      </div>

      <div className="relative mt-3">
        <nav aria-label="Patient portal" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:mx-0 lg:mt-3 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0">
          {NAV.map(({ label, icon: Icon, to, n, texto }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => cn(
                'flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium whitespace-nowrap transition-colors',
                'lg:h-auto lg:gap-2.5 lg:rounded-md lg:border-0 lg:px-2.5 lg:py-2 lg:text-xs',
                FOCO,
                isActive ? SELECCIONADO : 'border-line bg-surface text-ink hover:bg-surface-muted',
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon className="size-4 shrink-0 lg:size-3.5" />
                  <span className="flex-1">{label}</span>
                  {n !== undefined && texto && <Globo n={n} texto={texto} invertido={isActive} sinTooltip />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <span aria-hidden className="pointer-events-none absolute top-0 right-0 h-full w-8 bg-gradient-to-l from-surface to-transparent lg:hidden" />
      </div>

      <button
        type="button"
        onClick={() => setDatos((v) => !v)}
        aria-expanded={datos}
        className={cn('mt-3 flex h-9 w-full items-center gap-1.5 rounded-md px-1 text-[13px] font-semibold text-ink hover:bg-surface-muted lg:hidden', FOCO)}
      >
        Patient information
        <ChevronDown aria-hidden className={cn('size-4 text-ink-muted transition-transform', datos && 'rotate-180')} />
      </button>
      <div className={cn('gap-x-6 sm:grid-cols-2 lg:grid lg:grid-cols-1', datos ? 'grid' : 'hidden')}>
        <section className="mt-5">
          <h2 className="border-b border-line pb-1.5 text-[13px] font-semibold text-ink">General</h2>
          <dl className="mt-3 flex flex-col gap-3">
            <Dato icon={PersonStanding} label="Gender" value={paciente.genero} />
            <Dato icon={Calendar} label="Date of birth" value={paciente.nacimiento} />
            <Dato icon={Languages} label="Language" value={paciente.idioma} />
          </dl>
        </section>
        <section className="mt-5">
          <h2 className="border-b border-line pb-1.5 text-[13px] font-semibold text-ink">Contact</h2>
          <dl className="mt-3 flex flex-col gap-3">
            <Dato icon={Phone} label="Phone" value={paciente.telefono} />
            <Dato icon={Mail} label="Email" value={paciente.email} />
            <Dato icon={MapPin} label="Address" value={paciente.direccion} />
          </dl>
          <p className="mt-4 text-[11px] leading-relaxed text-ink-muted">Something out of date? Call us at {CLINICA.telefono} and we&apos;ll update it.</p>
        </section>
      </div>
    </aside>
  )
}

export function PortalShell() {
  const { sesion } = usePortal()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  if (!sesion) return <Navigate to="/login" replace />
  /* El detalle de un documento ocupa la pantalla entera, sin el panel (como el visor del original). */
  const completa = /^\/documents\/.+/.test(pathname)
  return (
    <div className="flex min-h-svh flex-col bg-page-background">
      <Topbar />
      <main className="revelar flex-1">
        {completa ? <Outlet /> : (
          <div className={cn(CONTENEDOR_PAGINA, 'flex flex-col gap-5 lg:flex-row')}>
            <PatientPanel />
            <div className="min-w-0 flex-1"><Outlet /></div>
          </div>
        )}
      </main>
    </div>
  )
}
