import { Children, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight, CircleCheck, ChevronDown, Phone, Clock, CalendarPlus, Download, FileText, Map as MapIcon, MapPin, Navigation, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_PANEL } from '@/lib/estilos'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { InnerCard } from '@/components/dashboard/primitives'
import { PageTitle } from '@/components/ui/page-title'
import { BARRA_TONOS } from '@/components/scheduling/TarjetaTurno'
import { CLINICA, fecha, type Documento, type EstadoDocumento, type EstadoTurno, type Turno } from '@/data/portal'
import { usePortal } from '@/data/store'
import { aviso } from '@/components/ui/toaster'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'

export { InnerCard } from '@/components/dashboard/primitives'

/** Lo que se va de una lista (una tarea hecha) se queda un momento para salir con animación, en su lugar (portal.md, "Celular (4)"). */
export function useConSalida<T extends { id: string }>(lista: T[], ms = 360) {
  const [salientes, setSalientes] = useState<{ x: T; i: number }[]>([])
  const previa = useRef(lista)
  const clave = lista.map((x) => x.id).join('|')
  useEffect(() => {
    const ids = new Set(lista.map((x) => x.id))
    const idos = previa.current.map((x, i) => ({ x, i })).filter(({ x }) => !ids.has(x.id))
    previa.current = lista
    if (!idos.length) return
    setSalientes((s) => [...s, ...idos])
    window.setTimeout(() => setSalientes((s) => s.filter((e) => !idos.some((d) => d.x.id === e.x.id))), ms)
  }, [clave]) // eslint-disable-line react-hooks/exhaustive-deps
  const todo = lista.map((x) => ({ x, saliendo: false }))
  salientes.forEach(({ x, i }) => { if (!todo.some((e) => e.x.id === x.id)) todo.splice(Math.min(i, todo.length), 0, { x, saliendo: true }) })
  return todo
}

/** La fila que sale: se corre a la derecha, se apaga y se cierra su lugar. */
export function Saliente({ saliendo, children }: { saliendo: boolean; children: ReactNode }) {
  const [ya, setYa] = useState(false)
  useEffect(() => { if (saliendo) requestAnimationFrame(() => setYa(true)) }, [saliendo])
  return (
    <div aria-hidden={saliendo || undefined} inert={saliendo || undefined} className={cn('grid motion-safe:transition-[grid-template-rows,opacity,translate] motion-safe:duration-(--duracion-lenta) motion-safe:ease-fluido', ya ? 'translate-x-8 grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr]')}>
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}

export const MAS = 'flex h-10 items-center justify-center gap-1 rounded-lg border border-line text-[13px] font-semibold text-dash-blue hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-dash-blue md:hidden'

/** La lista de un panel del Overview: scroll interno en vez de Show more; en el celular, sin scroll adentro, 3 y "See all"
   a su pestaña o, si no tiene, "Show all" ahí mismo (portal.md, "Overview" y "Celular (2)"). */
export function ListaScroll({ label, children, verTodo }: { label: string; children: ReactNode; verTodo?: string }) {
  const [todos, setTodos] = useState(false)
  const n = Children.count(children)
  return (
    <>
      <div role="region" aria-label={label} tabIndex={0} className={cn('-m-1 grid grid-cols-1 content-start gap-2 rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-dash-blue md:max-h-[26rem] md:overflow-y-auto md:overscroll-contain md:[scrollbar-width:thin]', !todos && 'max-md:[&>*:nth-child(n+4)]:hidden')}>
        {children}
      </div>
      {/* Con su pantalla, el link va siempre: es el único camino a ella desde el Home (portal.md, "Celular (21)"). */}
      {verTodo ? <Link to={verTodo} className={MAS}>See all {n > 3 && `${n} `}{label.toLowerCase()} <ArrowRight className="size-3.5" /></Link>
        : n > 3 && <button type="button" aria-expanded={todos} onClick={() => setTodos((v) => !v)} className={MAS}>{todos ? 'Show less' : `Show all ${n} ${label.toLowerCase()}`}</button>}
    </>
  )
}

/** Fila de la agenda plegable (turnos y derivaciones del Overview): arranca abierta y el paciente la cierra si quiere (portal.md, "Overview", 2026-12-03). */
export function FilaPlegable({ lead, titulo, sub, pill, tono, children }: { lead: ReactNode; titulo: ReactNode; sub: ReactNode; pill: ReactNode; tono: PillTone; children: ReactNode }) {
  /* En el celular arrancan cerradas, para no estirar el Home (portal.md, "Celular (2)"). */
  const [abierto, setAbierto] = useState(() => !window.matchMedia('(max-width: 767px)').matches)
  const id = useId()
  return (
    <InnerCard className={cn('border-l-[3px]', BARRA_TONOS[tono])}>
      <button type="button" aria-expanded={abierto} aria-controls={id} onClick={() => setAbierto((v) => !v)}
        className="flex w-full items-center gap-2.5 rounded-lg p-3 text-left focus-visible:outline-2 focus-visible:outline-dash-blue">
        {lead}
        {/* Mismo tamaño que las filas de Documents y Questionnaire: 12/11 en escritorio, 13/12 en el celular (portal.md, "Igualar (1)"). */}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-xs font-semibold text-ink max-md:text-[13px] max-md:leading-5">{titulo}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted max-md:text-[12px]">{sub}</span>
        </span>
        {pill}
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-ink-muted transition-transform', abierto && 'rotate-180')} />
      </button>
      {abierto && <div id={id} className="flex flex-col gap-1 border-t border-line-soft px-3 pt-2 pb-3 text-[11px] text-ink max-md:text-[12px]">{children}</div>}
    </InnerCard>
  )
}

/** Un turno de la agenda: fecha, motivo, hora y estado; abierto, profesional, lugar y acciones. */
export function TurnoAgenda({ t, tono, acciones }: { t: Turno; tono: PillTone; acciones?: ReactNode }) {
  const dia = new Date(`${t.fecha}T00:00`)
  return (
    <FilaPlegable
      tono={tono} titulo={t.motivo}
      lead={
        <span className="flex w-9 shrink-0 flex-col items-center rounded-md bg-surface-muted py-1 leading-none">
          <span className="text-[9px] font-semibold text-ink-muted uppercase">{dia.toLocaleString('en-US', { month: 'short' })}</span>
          <span className="mt-0.5 text-[15px] font-bold text-ink">{dia.getDate()}</span>
        </span>
      }
      sub={<><Clock className="size-3 shrink-0" /><span className="truncate">{t.hora}</span></>}
      pill={<Pill tone={tono} size="sm" className="shrink-0">{t.estado}</Pill>}
    >
      <span className="font-medium">{t.profesional}</span>
      <span className="flex items-center gap-1.5 text-ink-muted"><MapPin className="size-3 shrink-0" /><span className="truncate">{t.lugar}</span></span>
      {acciones && <div className="mt-1.5 flex flex-wrap items-center justify-end gap-2">{acciones}</div>}
    </FilaPlegable>
  )
}

/* El Card de PatientDetail de red-clone: panel blanco con sombra. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(TARJETA_PANEL, className)}>{children}</div>
}

/* Nombres de Figma (Home 3908:62011): Pending Signature / Signed / Expired. */
export const TONO_DOCUMENTO: Record<EstadoDocumento, PillTone> = { Pending: 'warning', Signed: 'success', Rejected: 'danger', Expired: 'danger' }
export const NOMBRE_ESTADO_DOC: Record<EstadoDocumento, string> = { Pending: 'Pending Signature', Signed: 'Signed', Rejected: 'Rejected', Expired: 'Expired' }

/** Título de página (ui/page-title) con acciones a la derecha. */
export function SectionHeader({ title, children, onBack }: { title: string; children?: ReactNode; onBack?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <span className="flex min-w-0 items-center gap-1">
        <BotonAtras onBack={onBack} />
        <PageTitle>{title}</PageTitle>
      </span>
      {children}
    </div>
  )
}

/** Celular: cada título lleva la flecha para volver; sin historia, al Home (portal.md, "Celular (8)"). */
/** Volver a la pantalla anterior o, sin historia (entró por un link), al Home. */
export function useVolver(sinHistoria = '/') {
  const navigate = useNavigate()
  return () => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate(sinHistoria))
}

export function BotonAtras({ onBack, className }: { onBack?: () => void; className?: string }) {
  const atras = useVolver()
  const volver = onBack ?? atras
  return (
    <button type="button" aria-label="Back" onClick={volver}
      className={cn('-ml-2 flex size-10 shrink-0 items-center justify-center rounded-md text-ink hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-dash-blue md:hidden', className)}>
      <ArrowLeft className="size-5" />
    </button>
  )
}

/** true por debajo de 768 px; se actualiza al girar o cambiar el ancho. */
export function useEsCelular() {
  const q = '(max-width: 767px)'
  const [es, setEs] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setEs(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return es
}

/** Celular: una fila que se toca entera, como las de Needs your attention: ícono, nombre, una línea, estado y flecha. */
export function FilaToque({ icon: Icon, titulo, sub, pill, pillAlLado, to, onClick, tonoIcono, className }: {
  icon: LucideIcon; titulo: ReactNode; sub?: ReactNode; pill?: ReactNode; pillAlLado?: boolean; to?: string; onClick?: () => void; tonoIcono?: string; className?: string
}) {
  const cuerpo = (
    <>
      <span className={cn(CAJA_ICONO, 'size-8 shrink-0', tonoIcono)}><Icon className="size-4" aria-hidden /></span>
      <span className={cn('flex-1', !pillAlLado && 'min-w-0')}>
        <span className="block text-[13px] leading-5 font-semibold text-ink">{titulo}</span>
        {pill && !pillAlLado ? (
          /* El estado abajo, al lado de la línea: el nombre usa todo el ancho; si no entra, la línea baja entera (portal.md, "Celular (21)"). */
          <span className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">{pill}{sub && <span className="text-[12px] text-ink-muted">{sub}</span>}</span>
        ) : sub && <span className={cn('text-[12px] leading-snug text-ink-muted', pillAlLado ? 'block' : 'line-clamp-2')}>{sub}</span>}
      </span>
      {/* El estado a la derecha, como Referral (portal.md, "Celular (23)" a "(25)"). */}
      {pillAlLado && pill}
      {(to || onClick) && <ChevronRight aria-hidden className="size-4 shrink-0 text-ink-faint" />}
    </>
  )
  const clase = cn('flex w-full items-center gap-2.5 p-3 text-left', (to || onClick) && 'transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dash-blue active:bg-surface-muted', className)
  if (to) return <Link to={to} className={clase}>{cuerpo}</Link>
  if (onClick) return <button type="button" onClick={onClick} className={clase}>{cuerpo}</button>
  return <div className={clase}>{cuerpo}</div>
}

/** Lo que va arriba de la hoja en el visor (aviso, Tabs, franja), alineado a sus bordes de 210 mm. */
export const SOBRE_HOJA = 'mx-auto mb-5 flex max-w-[calc(210mm+4px)] flex-col gap-3 px-0.5'

/** La barra de avance de `BarraAvance` (red-clone, TreatmentPlanList): azul mientras avanza, verde al completar. */
export function BarraAvance({ valor, label }: { valor: number; label: string }) {
  return (
    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <span className={cn('block h-full rounded-full', valor === 100 ? 'bg-dash-ok-fg' : 'bg-dash-blue')} style={{ width: `${valor}%` }} />
    </span>
  )
}

/** La tarjeta de cada ítem de Documents y Referral (Figma Home 3908:62011): card interna con ícono o avatar, pill y acción. */
export function Item({ lead, nombre, pill, detalle, accion }: { lead: ReactNode; nombre: ReactNode; pill: ReactNode; detalle: ReactNode; accion?: ReactNode }) {
  return (
    <InnerCard className="flex flex-col gap-3 p-3">
      <div className="flex flex-wrap items-start gap-x-2.5 gap-y-2">
        {lead}
        <span className="min-w-20 flex-1">
          {nombre}
          <span className="mt-1 block text-[11px] whitespace-nowrap text-ink-muted">{detalle}</span>
        </span>
        {/* El estado arriba a la derecha, como Appointments y Referral; si la columna es angosta, baja (portal.md, "Escritorio (1)"). */}
        {pill}
      </div>
      {accion && <div className="flex justify-end">{accion}</div>}
    </InnerCard>
  )
}


/** Un documento como tarjeta: el Overview y la lista de Documents en el celular, donde la tabla no entra. */
export function TarjetaDocumento({ d, onAbrir, verVencido }: { d: Documento; onAbrir: () => void; verVencido?: boolean }) {
  const celular = useEsCelular()
  const abre = d.estado !== 'Expired' || verVencido
  /* Igual en escritorio y celular: cuándo se envió o, si ya está firmado, cuándo se firmó (portal.md, "Escritorio (2)"). */
  const cuando = d.estado === 'Signed' && d.firmado ? `Signed ${fecha(d.firmado)}` : `Sent ${fecha(d.creado)}`
  /* Celular: la fila compacta, menos datos de una (portal.md, "Celular (8)"). */
  if (celular) return (
    <InnerCard className="overflow-hidden">
      <FilaToque icon={FileText} titulo={d.nombre} onClick={abre ? onAbrir : undefined}
        sub={<span className="whitespace-nowrap">{cuando}</span>}
        pill={<Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="shrink-0">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>} pillAlLado />
    </InnerCard>
  )
  return (
    <Item
      lead={<span className={cn(CAJA_ICONO, 'size-8')}><FileText className="size-4" /></span>}
      nombre={<span className="block text-[12px] leading-4 font-semibold text-ink">{d.nombre}</span>}
      pill={<Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="shrink-0">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>}
      detalle={cuando}
      accion={d.estado === 'Expired'
        ? verVencido && <Button size="sm" variant="secondary" onClick={onAbrir}>View</Button>
        : <Button size="sm" onClick={onAbrir}>{d.estado === 'Pending' ? 'Sign' : 'Review'}</Button>}
    />
  )
}

/* "10:00 - 11:00 AM" → horas de 24 para el .ics (el inicio sin AM/PM toma el del final). */
function horas(hora: string): [string, string] {
  const [ini, fin] = hora.split(' - ')
  const a24 = (h: string, sufijo: string) => {
    const [, hh, mm, suf = sufijo] = h.match(/(\d+):(\d+)\s*(AM|PM)?/) ?? []
    const n = (Number(hh) % 12) + (suf === 'PM' ? 12 : 0)
    return `${String(n).padStart(2, '0')}${mm}00`
  }
  const sufijoFin = fin.match(/AM|PM/)?.[0] ?? 'AM'
  return [a24(ini, sufijoFin), a24(fin, sufijoFin)]
}

function bajarIcs(t: Turno) {
  const dia = t.fecha.replaceAll('-', '')
  const [ini, fin] = horas(t.hora)
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Confidentally//Patient Portal//EN', 'BEGIN:VEVENT', `UID:${t.id}@confidentally`,
    `DTSTART:${dia}T${ini}`, `DTEND:${dia}T${fin}`, `SUMMARY:${t.motivo} · ${CLINICA.nombre}`, `DESCRIPTION:With ${t.profesional}`,
    `LOCATION:${CLINICA.direccion}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  a.download = `${t.motivo.replace(/\W+/g, '-').toLowerCase()}.ics`
  a.click()
  URL.revokeObjectURL(a.href)
}

/** Un ícono con tooltip que abre las opciones (calendario o mapa). */
function MenuTurno({ icono: Icono, label, children }: { icono: LucideIcon; label: string; children: ReactNode }) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" iconOnly aria-label={label}><Icono /></Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent className="bg-tooltip text-white">{label}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" collisionPadding={8} className="min-w-52 [&_[role=menuitem]]:whitespace-nowrap">{children}</DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Agendar el turno (Google Calendar, o .ics para Apple Calendar y Outlook) y abrir la clínica en Google Maps o Apple Maps. */
export function AccionesTurno({ t }: { t: Turno }) {
  const dia = t.fecha.replaceAll('-', '')
  const [ini, fin] = horas(t.hora)
  const google = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: `${t.motivo} · ${CLINICA.nombre}`, dates: `${dia}T${ini}/${dia}T${fin}`,
    details: `With ${t.profesional}`, location: CLINICA.direccion, ctz: 'America/Los_Angeles',
  })}`
  const dir = encodeURIComponent(CLINICA.direccion)
  return (
    <TooltipProvider delayDuration={150}>
      <span className="mr-auto flex gap-1">
        <MenuTurno icono={CalendarPlus} label="Add to calendar">
          <DropdownMenuItem asChild><a href={google} target="_blank" rel="noreferrer"><CalendarDays /> Google Calendar</a></DropdownMenuItem>
          <DropdownMenuItem onSelect={() => bajarIcs(t)}><Download /> Apple Calendar / Outlook</DropdownMenuItem>
        </MenuTurno>
        <MenuTurno icono={MapPin} label="Open in Maps">
          <DropdownMenuItem asChild><a href={`https://www.google.com/maps/search/?api=1&query=${dir}`} target="_blank" rel="noreferrer"><MapIcon /> Google Maps</a></DropdownMenuItem>
          <DropdownMenuItem asChild><a href={`https://maps.apple.com/?q=${dir}`} target="_blank" rel="noreferrer"><Navigation /> Apple Maps</a></DropdownMenuItem>
        </MenuTurno>
      </span>
    </TooltipProvider>
  )
}

export const TONO_TURNO: Record<EstadoTurno, PillTone> = { Proposed: 'warning', Booked: 'info', Cancelled: 'danger', Fulfilled: 'success', Waitlist: 'neutral' }

/** Calendario y mapa, Cancel y Confirm de un turno que sigue en pie (Overview y Appointments). */
export function BotonesTurno({ t, onCancelar }: { t: Turno; onCancelar: (t: Turno) => void }) {
  const { cambiarTurno } = usePortal()
  if (t.estado !== 'Proposed' && t.estado !== 'Booked') return null
  return (
    <>
      <AccionesTurno t={t} />
      <Button variant="secondary" size="sm" onClick={() => onCancelar(t)}>Cancel</Button>
      {t.estado === 'Proposed' && (
        <Button size="sm" onClick={() => { cambiarTurno(t.id, 'Booked'); aviso.ok('The appointment has been successfully confirmed.') }}>Confirm</Button>
      )}
    </>
  )
}

/** La confirmación sí/no de cancelar un turno. */
export function CancelarTurno({ t, onClose }: { t: Turno | null; onClose: () => void }) {
  const { cambiarTurno } = usePortal()
  if (!t) return null
  return (
    <ConfirmDialog
      title="Cancel appointment?" tone="danger" confirmLabel="Yes, cancel" cancelLabel="Keep appointment"
      onCancel={onClose}
      onConfirm={() => { cambiarTurno(t.id, 'Cancelled'); aviso.ok('Your appointment has been cancelled.'); onClose() }}
    >
      {t.motivo} on {fecha(t.fecha)} · {t.hora} will be cancelled.
    </ConfirmDialog>
  )
}

/** Celular: lo que importa de la sección antes de la lista, como el "Talones disponibles" de OSDE (portal.md, "Celular (6)"). */
export function Resumen({ titulo, n, texto, listo, className }: { titulo: string; n: number; texto: [string, string]; listo: string; className?: string }) {
  return (
    <section aria-label={titulo} className={cn('rounded-xl bg-dash-count-bg p-3 md:hidden', className)}>
      <h2 className="px-1 text-[14px] font-bold text-ink">{titulo}</h2>
      <p className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-surface px-3 py-2.5 text-center text-[13px] text-ink">
        {n > 0 ? <><span className="text-[18px] font-bold text-dash-blue tabular-nums">{n}</span> {texto[n === 1 ? 0 : 1]}</>
          : <><CircleCheck className="size-4 shrink-0 text-dash-ok-fg" aria-hidden /> {listo}</>}
      </p>
    </section>
  )
}

/** Celular: el vacío trae su acción, como "Buscar en la cartilla" de OSDE; turnos se piden por teléfono (portal.md, "Celular (7)"). */
export function LlamarClinica({ className }: { className?: string }) {
  return (
    <a href={`tel:${CLINICA.telefono.replace(/\D/g, '')}`}
      className={cn('flex min-h-12 items-center gap-3 rounded-lg bg-dash-count-bg px-4 py-2.5 text-[13px] font-semibold text-dash-blue transition-colors hover:bg-brand-tint focus-visible:outline-2 focus-visible:outline-dash-blue md:hidden', className)}>
      <Phone className="size-4 shrink-0" aria-hidden />
      <span className="flex min-w-0 flex-1 flex-col">Call {CLINICA.nombre} to book<span className="text-[12px] font-normal text-ink-muted">{CLINICA.telefono}</span></span>
      <ChevronRight className="size-4 shrink-0" aria-hidden />
    </a>
  )
}

/* Celular: los filtros como fila de chips que se desliza, debajo del título, en vez del menú en hoja (portal.md, "Celular (18)" y "(20)").
   Mismos grupos que FilterMenu: tocar una opción la suma o la saca; All limpia todo. */
type GrupoChips = { title?: string; options: { value: string; count?: number }[]; value: string[]; onChange: (v: string[]) => void }
const CHIP = 'flex h-7 shrink-0 items-center gap-1 rounded-full border px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue'
export function ChipsFiltro({ label, groups, className }: { label: string; groups: GrupoChips[]; className?: string }) {
  const ninguno = groups.every((g) => g.value.length === 0)
  const chip = (on: boolean) => cn(CHIP, on ? 'border-dash-blue bg-dash-blue text-white' : 'border-line bg-surface text-ink active:bg-surface-muted')
  return (
    <div role="group" aria-label={label} className={cn('-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:hidden', className)}>
      <button type="button" aria-pressed={ninguno} onClick={() => groups.forEach((g) => g.onChange([]))} className={chip(ninguno)}>All</button>
      {groups.map((g, i) => (
        <span key={g.title ?? i} className="contents">
          {i > 0 && <span aria-hidden className="my-1 w-px shrink-0 bg-line" />}
          {g.options.map((o) => {
            const on = g.value.includes(o.value)
            return (
              <button key={o.value} type="button" aria-pressed={on} onClick={() => g.onChange(on ? g.value.filter((v) => v !== o.value) : [...g.value, o.value])} className={chip(on)}>
                {o.value}
                {o.count !== undefined && <span className={cn('text-[11px] tabular-nums', on ? 'text-white/80' : 'text-ink-muted')}>{o.count}</span>}
              </button>
            )
          })}
        </span>
      ))}
    </div>
  )
}
