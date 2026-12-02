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

export const TONO_DOCUMENTO: Record<EstadoDocumento, PillTone> = { Pending: 'warning', Signed: 'success', Rejected: 'danger' }
export const NOMBRE_ESTADO_DOC: Record<EstadoDocumento, string> = { Pending: 'Pending', Signed: 'Signed', Rejected: 'Rejected' }

/** Título de página (ui/page-title) con acciones a la derecha. */
export function SectionHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <PageTitle>{title}</PageTitle>
      {children}
    </div>
  )
}
