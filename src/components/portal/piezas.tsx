import { useId, useState, type ReactNode } from 'react'
import { BotonExpandirTodo } from '@/components/patients/ledger/LedgerRowDetail'
import { CalendarDays, ChevronDown, ChevronsUpDown, Clock, CalendarPlus, Download, FileText, Map as MapIcon, MapPin, Navigation, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_PANEL } from '@/lib/estilos'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { InnerCard } from '@/components/dashboard/primitives'
import { PageTitle } from '@/components/ui/page-title'
import { BARRA_TONOS } from '@/components/scheduling/TarjetaTurno'
import { CLINICA, fecha, type Documento, type EstadoDocumento, type Turno } from '@/data/portal'

export { InnerCard } from '@/components/dashboard/primitives'

/** La lista de un panel del Overview: scroll interno en vez de Show more (portal.md, "Overview"). */
export function ListaScroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="-m-1 grid max-h-[26rem] content-start gap-2 overflow-y-auto overscroll-contain rounded-lg p-1 [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-dash-blue">
      {children}
    </div>
  )
}

/** Qué filas de una lista plegable están abiertas, y el botón de expandir / colapsar todo del Ledger de la app. */
export function usePlegables(ids: string[]) {
  const [abiertas, setAbiertas] = useState<string[]>([])
  const alguna = ids.some((id) => abiertas.includes(id))
  const todas = ids.length > 0 && ids.every((id) => abiertas.includes(id))
  const expandir = () => setAbiertas(ids)
  const boton = ids.length === 0 ? null : alguna
    ? <BotonExpandirTodo todasAbiertas={todas} hayAlgunaAbierta onExpandirTodo={expandir} onColapsarTodo={() => setAbiertas([])} />
    : (
      // Todo cerrado: el BotonExpandirTodo de red-clone no se ve; acá queda "Expand all" con su mismo estilo (portal.md, "Overview").
      <button type="button" onClick={expandir} className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12px] font-medium text-ink-muted hover:bg-surface-muted">
        <ChevronsUpDown className="size-3.5" /> Expand all
      </button>
    )
  return {
    boton,
    abierta: (id: string) => abiertas.includes(id),
    alternar: (id: string) => setAbiertas((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id])),
  }
}

/** Fila de la agenda colapsada (turnos y derivaciones del Overview): cerrada, lo justo para ubicarla; al abrirla, el resto (portal.md, "Overview"). */
export function FilaPlegable({ lead, titulo, sub, pill, tono, abierto, onAlternar, children }: { lead: ReactNode; titulo: ReactNode; sub: ReactNode; pill: ReactNode; tono: PillTone; abierto: boolean; onAlternar: () => void; children: ReactNode }) {
  const id = useId()
  return (
    <InnerCard className={cn('border-l-[3px]', BARRA_TONOS[tono])}>
      <button type="button" aria-expanded={abierto} aria-controls={id} onClick={onAlternar}
        className="flex w-full items-center gap-2.5 rounded-lg p-2.5 text-left focus-visible:outline-2 focus-visible:outline-dash-blue">
        {lead}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-semibold text-ink">{titulo}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-muted">{sub}</span>
        </span>
        {pill}
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-ink-muted transition-transform', abierto && 'rotate-180')} />
      </button>
      {abierto && <div id={id} className="flex flex-col gap-1 border-t border-line-soft px-2.5 pt-2 pb-2.5 text-[11px] text-ink">{children}</div>}
    </InnerCard>
  )
}

/** Un turno de la agenda: fecha, motivo, hora y estado; abierto, profesional, lugar y acciones. */
export function TurnoAgenda({ t, tono, acciones, abierto, onAlternar }: { t: Turno; tono: PillTone; acciones?: ReactNode; abierto: boolean; onAlternar: () => void }) {
  const dia = new Date(`${t.fecha}T00:00`)
  return (
    <FilaPlegable
      tono={tono} titulo={t.motivo} abierto={abierto} onAlternar={onAlternar}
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
export function SectionHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PageTitle>{title}</PageTitle>
      {children}
    </div>
  )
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
      <div className="flex items-start gap-2.5">
        {lead}
        <span className="min-w-0 flex-1">
          {nombre}
          <span className="mt-1 block text-[11px] text-ink-muted">{detalle}</span>
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        {pill}
        {accion}
      </div>
    </InnerCard>
  )
}


/** Un documento como tarjeta: el Overview y la lista de Documents en el celular, donde la tabla no entra. */
export function TarjetaDocumento({ d, onAbrir, verVencido }: { d: Documento; onAbrir: () => void; verVencido?: boolean }) {
  return (
    <Item
      lead={<span className={cn(CAJA_ICONO, 'size-8')}><FileText className="size-4" /></span>}
      nombre={<span className="line-clamp-2 text-[12px] leading-4 font-semibold text-ink">{d.nombre}</span>}
      pill={<Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="shrink-0">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>}
      detalle={`Assigned: ${fecha(d.creado)}`}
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
