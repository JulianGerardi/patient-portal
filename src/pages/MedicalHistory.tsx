import { Navigate, useParams } from 'react-router-dom'
import { Pill } from '@/components/ui/pill'
import { EmptyState } from '@/components/ui/empty-state'
import { COLUMNA, Card, SectionHeader } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import type { Categoria, ClinicalItem } from '@/data/clinicalItems'

/* Celular: cada categoría de la historia clínica en su propia pantalla, desde My account (portal.md, "Celular (14)"). */
export const SLUG_HISTORIA: Record<string, Categoria> = {
  medication: 'Medication', surgeries: 'Past surgery and hospitalization', conditions: 'Medical conditions', allergies: 'Allergies',
}
export const slugDe = (c: Categoria) => Object.keys(SLUG_HISTORIA).find((k) => SLUG_HISTORIA[k] === c)!
const TONO: Record<ClinicalItem['status'], 'info' | 'success'> = { Prescribed: 'info', Completed: 'success' }

export default function MedicalHistory() {
  const categoria = SLUG_HISTORIA[useParams().categoria ?? '']
  if (!categoria) return <Navigate to="/more" replace />
  return (
    <div className={`${COLUMNA} flex flex-col gap-5`}>
      <SectionHeader title={categoria} />
      <ListaHistoria categoria={categoria} />
    </div>
  )
}

/** Lo registrado en una categoría, sin el título de la pantalla. */
export function ListaHistoria({ categoria }: { categoria: Categoria }) {
  const items = usePortal().historia[categoria]
  return (
      <Card className="overflow-hidden">
        {items.length === 0 ? (
          <EmptyState title="Nothing recorded" detail="Your dentist has not recorded anything yet." className="py-8" />
        ) : (
          <ul className="divide-y divide-line-soft">
            {items.map((it) => (
              <li key={it.id} className="flex flex-col gap-1 px-4 py-3">
                <span className="flex items-start gap-2">
                  <span className="min-w-0 flex-1 text-[14px] font-semibold break-words text-ink">{it.name}</span>
                  <Pill tone={TONO[it.status]} size="sm" className="shrink-0">{it.status}</Pill>
                </span>
                {it.detail && <span className="text-[12px] tracking-wide text-ink-muted">{it.detail}</span>}
                <span className="text-[11px] text-ink-muted">Since: {it.since}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
  )
}
