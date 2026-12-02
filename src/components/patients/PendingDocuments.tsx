import { useState } from 'react'
import {
  ClipboardList, CreditCard, FileSignature, IdCard, Inbox, Scan, Send, ShieldCheck, Wallet,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { aviso } from '@/components/ui/toaster'
import { Button, buttonClasses } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Tabs } from '@/components/ui/tabs'
import { EmptyState } from '@/components/ui/empty-state'
import { ShowMore } from '@/components/ui/show-more'
import { Globo } from '@/components/ui/globo'
import { DOCS_PENDIENTES, type DocPendiente, type MotivoDoc, type Responsable, type TipoDoc } from '@/data/pendingDocuments'

/* Documentos pendientes del paciente, en el Patient Dashboard en lugar de la tabla de Insurance (Julián, 2026-10-05):
   por urgencia, con quién tiene que actuar y la acción para resolverlo. Resolver uno lo saca de pendientes. Ver
   design-reference/figma/modulos/patient-dashboard.md. */

const ICONO: Record<TipoDoc, LucideIcon> = {
  consent: FileSignature, form: ClipboardList, insurance: CreditCard, referral: Send, privacy: ShieldCheck, image: Scan, financial: Wallet, id: IdCard,
}
const TONO_MOTIVO: Record<MotivoDoc, PillTone> = { 'Pending signature': 'warning', Expired: 'danger', Missing: 'danger', 'Needs review': 'info' }
const QUIEN: Record<Responsable, string> = { Patient: 'Patient', Provider: 'Provider', 'Front desk': 'Front desk' }

const venceTexto = (d: DocPendiente) =>
  d.dias < 0 ? `Overdue ${-d.dias} ${d.dias === -1 ? 'day' : 'days'}` : d.dias === 0 ? 'Due today' : `Due ${d.vence.replace(/, \d{4}$/, '')}`

function useDocsPendientes(iniciales: DocPendiente[]) {
  const [docs, setDocs] = useState(iniciales)
  const resolver = (d: DocPendiente) => {
    setDocs((ds) => ds.map((x) => (x.id === d.id ? { ...x, resuelto: '10/05/2026' } : x)))
    const hecho = d.accion === 'Send reminder' || d.accion === 'Request update' ? 'sent to the patient' : d.accion === 'Upload' ? 'uploaded' : d.accion === 'Sign' ? 'signed' : 'reviewed'
    aviso.ok(`${d.nombre} ${hecho}.`)
  }
  return { docs, resolver }
}

/* El ícono del documento en el cuadrado celeste de Pending task: el estado lo dicen la pill y la fecha (README, "Pending
   task y Pending documents", 2026-11-30). */
function IconoDoc({ d }: { d: DocPendiente }) {
  const Icono = ICONO[d.tipo]
  return <span className={cn(CAJA_ICONO, 'size-9')}><Icono className="size-4" /></span>
}

/* Cuántos documentos se ven antes de "Show N more" (patient-dashboard.md, 2026-10-12). */
const TOPE = 4

const GRUPOS: { titulo: string; filtro: (d: DocPendiente) => boolean }[] = [
  { titulo: 'Overdue', filtro: (d) => d.dias < 0 },
  { titulo: 'Due this week', filtro: (d) => d.dias >= 0 && d.dias <= 7 },
  { titulo: 'Later', filtro: (d) => d.dias > 7 },
]

export function PendingDocuments({ docs: iniciales = DOCS_PENDIENTES, enCaja = true }: {
  docs?: DocPendiente[]
  /** Alto fijo con scroll adentro; sin columna (< lg) no hay alto del que tirar y va con "Show N more" (README, Responsive, 2026-12-01). */
  enCaja?: boolean
}) {
  const { docs, resolver } = useDocsPendientes(iniciales)
  const acciones = [...new Set(docs.map((d) => d.accion))]
  /* Tabs por urgencia en vez de por quién actúa -mismas categorías que Pending Task, como tabs en las dos
     (Julián, 2026-10-29)-. Quién tiene que actuar sigue viéndose en cada fila. */
  const [urgencia, setUrgencia] = useState(GRUPOS[0]!.titulo)
  const grupoActivo = GRUPOS.find((g) => g.titulo === urgencia)!
  const pendientes = docs.filter((d) => !d.resuelto)
  const visibles = pendientes.filter(grupoActivo.filtro)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {/* Título y pestañas en la misma fila, sin "N to resolve": las pestañas ya dicen cuántos hay (patient-dashboard.md,
          2026-11-24). */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold text-ink">Pending documents</h2>
        <Tabs
          size="sm" aria-label="Filter by urgency"
          tabs={GRUPOS.map((g) => ({ value: g.titulo, count: pendientes.filter(g.filtro).length }))}
          value={urgencia} onChange={setUrgencia}
        />
      </div>

      {visibles.length === 0 ? (
        <EmptyState
          icon={Inbox} title="Nothing here"
          detail={pendientes.length === 0 ? 'Every document of this patient is signed, uploaded and up to date.' : 'No pending documents in this group.'}
          className="py-8"
        />
      ) : (
        /* Los primeros TOPE documentos, en el orden de los grupos; el resto se carga solo al acercarse al final del
           scroll, sin botón (ui/show-more). Alto fijo (enCaja + llenarAlto): no se acomoda al total, para no saltar
           de alto al cambiar de tab (patient-dashboard.md, 2026-10-29). */
        <ShowMore total={visibles.length} limit={TOPE} enCaja={enCaja} llenarAlto={enCaja} filas="li" cargarAlScroll={enCaja} label="pending documents" className="flex flex-col gap-4">
          {(n) => {
            const enOrden = GRUPOS.flatMap((g) => visibles.filter(g.filtro)).slice(0, n)
            return GRUPOS.map((g) => {
              const del = enOrden.filter(g.filtro)
              if (!del.length) return null
              return (
                <section key={g.titulo} aria-label={g.titulo} className="flex flex-col gap-1.5">
                  <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{g.titulo}&nbsp;<Globo n={visibles.filter(g.filtro).length} texto={['document', 'documents']} sinTooltip /></p>
                  <ul className="shadow-hairline flex flex-col divide-y divide-line-soft rounded-lg">
                    {del.map((d) => (
                      <li key={d.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
                        <IconoDoc d={d} />
                        {/* El nombre pide 14rem: en una columna angosta el vencimiento y el botón bajan a otro renglón
                            en vez de aplastarlo (patient-dashboard.md, 2026-10-17). */}
                        <span className="min-w-0 flex-1 basis-56">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-[13px] font-semibold text-ink">{d.nombre}</span>
                            <Pill tone={TONO_MOTIVO[d.motivo]} size="sm">{d.motivo}</Pill>
                          </span>
                          <span className="block truncate text-[12px] text-ink-muted">{d.detalle}</span>
                        </span>
                        <span className="ml-auto flex shrink-0 items-center gap-3">
                          <span className="flex flex-col items-end gap-0.5 text-right">
                            <span className={cn('text-[12px] font-semibold tabular-nums', d.dias < 0 ? 'text-dash-bad-fg' : 'text-ink')}>{venceTexto(d)}</span>
                            <span className="text-[11px] text-ink-muted">{QUIEN[d.responsable]}</span>
                          </span>
                          {/* El hueco del botón mide lo de la acción más ancha (fantasmas invisibles en la misma celda): las
                              fechas quedan en columna aunque cada fila diga otra cosa (patient-dashboard.md, 2026-11-30). */}
                          <span className="grid shrink-0 justify-items-end [&>*]:col-start-1 [&>*]:row-start-1">
                            {acciones.map((a) => <span key={a} aria-hidden className={cn(buttonClasses({ size: 'sm' }), 'invisible')}>{a}</span>)}
                            <Button size="sm" onClick={() => resolver(d)}>{d.accion}</Button>
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })
          }}
        </ShowMore>
      )}
    </div>
  )
}
