import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Clock, FileSignature, FileText, MapPin, Stethoscope } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, ICONO_DATO, TARJETA_INTERNA, TARJETA_PANEL } from '@/lib/estilos'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { diaSemana, fecha, type Documento, type EstadoDocumento, type EstadoTurno, type Turno } from '@/data/portal'

/* Las mismas cards de red-clone (patient-dashboard.md): panel blanco con sombra y cards internas. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(TARJETA_PANEL, className)}>{children}</div>
}

export function InnerCard({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn(TARJETA_INTERNA, className)}>{children}</div>
}

/** Título de un bloque del Overview: ícono, nombre, contador y "View all" a la derecha. */
export function PanelHeader({ icon: Icon, title, n, texto, to }: {
  icon: typeof FileText
  title: string
  n?: number
  texto?: [string, string]
  to?: string
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className={cn(CAJA_ICONO, 'size-8')}><Icon className="size-4" /></span>
      <h2 className="text-[15px] font-bold text-ink">
        {title} {n !== undefined && texto && <Globo n={n} texto={texto} />}
      </h2>
      {to && (
        <Link to={to} className="ml-auto flex items-center gap-1 text-xs font-semibold text-dash-blue hover:underline">
          View all <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  )
}

export const TONO_TURNO: Record<EstadoTurno, PillTone> = {
  Unconfirmed: 'warning', Confirmed: 'info', Fulfilled: 'success', Cancelled: 'danger', 'No show': 'neutral',
}

const BARRA: Record<PillTone, string> = {
  success: 'border-l-dash-ok-fg', info: 'border-l-dash-busy-fg', warning: 'border-l-warn-fg',
  danger: 'border-l-dash-bad-fg', neutral: 'border-l-ink-faint', purple: 'border-l-purple-fg',
}

/** La card de turno de red-clone (TarjetaTurno): barra y pill del color del estado, fecha en un bloque a la izquierda. */
export function AppointmentCard({ turno, acciones, className }: { turno: Turno; acciones?: ReactNode; className?: string }) {
  const tono = TONO_TURNO[turno.estado]
  const d = turno.fecha.split('-')[2]
  const mes = fecha(turno.fecha).split(' ')[0]
  return (
    <InnerCard className={cn('border-l-[3px] p-3', BARRA[tono], className)}>
      <div className="flex items-start gap-3">
        <span className="flex w-11 shrink-0 flex-col items-center rounded-md bg-info-bg py-1 text-dash-blue" aria-hidden>
          <span className="text-[10px] font-semibold uppercase">{mes}</span>
          <span className="text-[17px] leading-none font-bold">{Number(d)}</span>
          <span className="text-[10px] text-ink-muted">{diaSemana(turno.fecha)}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-2">
            <p className="min-w-0 flex-1 text-[13px] leading-snug font-semibold text-ink">{turno.motivo}</p>
            <Pill tone={tono} size="sm" className="shrink-0">{turno.estado}</Pill>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[11px] text-ink"><Clock className={ICONO_DATO} /> {fecha(turno.fecha)} · {turno.hora}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink"><Stethoscope className={ICONO_DATO} /> {turno.profesional}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-ink"><MapPin className={ICONO_DATO} /> <span className="truncate">{turno.lugar}</span></p>
        </div>
      </div>
      {acciones && <div className="mt-2.5 flex items-center justify-end gap-2">{acciones}</div>}
    </InnerCard>
  )
}

export const TONO_DOCUMENTO: Record<EstadoDocumento, PillTone> = { Pending: 'warning', Signed: 'success', Rejected: 'danger' }
export const NOMBRE_ESTADO_DOC: Record<EstadoDocumento, string> = { Pending: 'Pending signature', Signed: 'Signed', Rejected: 'Rejected' }

/** Un documento en una lista corta (Overview, campana): ícono, nombre, quién y cuándo, estado y acción. */
export function DocumentRow({ doc, accion }: { doc: Documento; accion?: ReactNode }) {
  const Icono = doc.estado === 'Pending' ? FileSignature : FileText
  return (
    <InnerCard className="flex items-center gap-3 p-3">
      <span className={cn(CAJA_ICONO, 'size-8')}><Icono className="size-4" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="min-w-0 text-[13px] font-semibold text-ink">{doc.nombre}</p>
          <Pill tone={TONO_DOCUMENTO[doc.estado]} size="sm">{NOMBRE_ESTADO_DOC[doc.estado]}</Pill>
        </div>
        <p className="mt-0.5 truncate text-[11px] text-ink-muted">{doc.profesional} · {fecha(doc.creado)}</p>
      </div>
      {accion}
    </InnerCard>
  )
}

/** El encabezado de cada sección: título, bajada y acciones a la derecha. */
export function SectionHeader({ title, detail, children }: { title: string; detail?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="flex min-h-8 items-center text-xl leading-[1.3] font-semibold text-ink">{title}</h1>
        {detail && <p className="mt-0.5 text-[13px] text-ink-muted">{detail}</p>}
      </div>
      {children}
    </div>
  )
}
