import type { ReactNode } from 'react'
import { CalendarClock, CalendarDays, CalendarPlus, Download, FileText, Map as MapIcon, MapPin, Navigation, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_PANEL } from '@/lib/estilos'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { InnerCard } from '@/components/dashboard/primitives'
import { PageTitle } from '@/components/ui/page-title'
import { CLINICA, HOY, fecha, type Documento, type EstadoDocumento, type Turno } from '@/data/portal'

export { InnerCard } from '@/components/dashboard/primitives'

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
    <InnerCard className="flex flex-col gap-2 p-3">
      <div className="flex items-start gap-2.5">
        {lead}
        <span className="min-w-0 flex-1">{nombre}</span>
        {pill}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-[11px] text-ink-muted">{detalle}</span>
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

/** para cuándo es. A tres días o menos va en ámbar, como el banner de tareas. */
export function Vence({ fecha: f, className }: { fecha: string; className?: string }) {
  const dias = Math.round((Date.parse(f) - Date.parse(HOY)) / 864e5)
  const corta = fecha(f).replace(/, \d{4}$/, '')
  const texto = dias < 0 ? `Overdue · ${corta}` : dias === 0 ? 'Due today' : dias === 1 ? 'Due tomorrow' : dias <= 7 ? `Due in ${dias} days` : `Due ${corta}`
  return (
    <span title={`Due ${fecha(f)}`} className={cn('inline-flex items-center gap-1 text-[11px] font-medium whitespace-nowrap', dias <= 3 ? 'text-attn-fg' : 'text-ink-muted', className)}>
      <CalendarClock className="size-3.5 shrink-0" aria-hidden /> {texto}
    </span>
  )
}

/** lo que vence antes, primero; lo que no tiene fecha, al final. */
export const porVencimiento = (a?: string, b?: string) => (a ?? '9999').localeCompare(b ?? '9999')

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
