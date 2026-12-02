import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { TARJETA_PANEL } from '@/lib/estilos'
import type { PillTone } from '@/components/ui/pill'
import { PageTitle } from '@/components/ui/page-title'
import type { EstadoDocumento } from '@/data/portal'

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
