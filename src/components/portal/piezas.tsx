import type { ReactNode } from 'react'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_PANEL } from '@/lib/estilos'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Button } from '@/components/ui/button'
import { InnerCard } from '@/components/dashboard/primitives'
import { PageTitle } from '@/components/ui/page-title'
import { fecha, type Documento, type EstadoDocumento } from '@/data/portal'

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
