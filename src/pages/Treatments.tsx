import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Archive, Ban, CalendarDays, Check, DollarSign, Layers, Star, Wallet } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ICONO_DATO, TARJETA_PANEL } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Tabs } from '@/components/ui/tabs'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { DocumentHtml } from '@/components/ui/document-html'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { hojaCaso } from '@/components/portal/hojas'
import { aviso } from '@/components/ui/toaster'
import { Card, InnerCard, SectionHeader } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { fecha, moneda, type Caso, type Plan } from '@/data/portal'

/* Lista con la card de plan de la app (Julián, 2026-12-02) y detalle de Figma 3804:860445 (design-reference/portal.md, 4d). */
const totales = (c: Caso) => {
  const total = c.procedimientos.reduce((s, p) => s + p.monto, 0)
  const seguro = c.procedimientos.reduce((s, p) => s + p.seguro, 0)
  return { total, seguro, paciente: total - seguro }
}

/** Rótulo chico y valor, como `Dato` de TreatmentPlanList en red-clone. */
function Dato({ label, valor, icono: Icono }: { label: string; valor: string; icono?: typeof DollarSign }) {
  return (
    <span className="block min-w-0 leading-tight">
      <span className="block text-[11px] whitespace-nowrap text-ink-muted">{label}</span>
      <span className="mt-0.5 flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap text-ink tabular-nums">
        {Icono && <Icono className={ICONO_DATO} aria-hidden />} {valor}
      </span>
    </span>
  )
}

/** La barra de avance de `BarraAvance` (red-clone, TreatmentPlanList). */
function BarraAvance({ valor, label }: { valor: number; label: string }) {
  return (
    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={label} aria-valuenow={valor} aria-valuemin={0} aria-valuemax={100}>
      <span className={cn('block h-full rounded-full', valor === 100 ? 'bg-dash-ok-fg' : 'bg-dash-blue')} style={{ width: `${valor}%` }} />
    </span>
  )
}

type Resumen = { estado: string; tono: PillTone; nota: string; avance: number; total: number; procedimientos: number }

/** Estado, avance y total de un plan para su card: el caso aceptado manda; si no, la opción recomendada. */
function resumen(pl: Plan): Resumen {
  const aceptado = pl.casos.find((c) => c.estado === 'Accepted')
  const base = aceptado ?? pl.casos.find((c) => c.tipo === 'Recommended') ?? pl.casos[0]
  const procedimientos = base.procedimientos.length
  const total = totales(base).total
  if (pl.casos.some((c) => c.estado === 'Pending')) {
    return { estado: 'Presented', tono: TONO_ESTADO.Presented, nota: `${pl.casos.length} options · Ready for your review and decision`, avance: 0, total, procedimientos }
  }
  if (!aceptado) return { estado: 'Discarded', tono: TONO_ESTADO.Discarded, nota: 'Discarded', avance: 0, total, procedimientos }
  const avance = Math.round((pl.hechos / procedimientos) * 100)
  const estado = avance === 100 ? 'Completed' : avance > 0 ? 'In progress' : 'Accepted'
  return { estado, tono: TONO_ESTADO[estado], nota: `Overall completion: ${avance}% · ${pl.hechos} of ${procedimientos} completed`, avance, total, procedimientos }
}

/* Los tonos de TONO_CASO de red-clone (clinical/TreatmentPlanSection). */
const TONO_CASO: Record<Caso['estado'], PillTone> = { Pending: 'info', Accepted: 'success', Discarded: 'danger' }
const NOMBRE_CASO: Record<Caso['estado'], string> = { Pending: 'Presented', Accepted: 'Accepted', Discarded: 'Discarded' }
const TONO_ESTADO: Record<string, PillTone> = { Presented: 'info', Accepted: 'success', 'In progress': 'info', Completed: 'success', Discarded: 'danger' }

/** La card de plan de la app (PlanCard de red-clone, clinical/TreatmentPlanList): toda la card abre el plan. */
export function PlanCard({ plan, onAbrir }: { plan: Plan; onAbrir: () => void }) {
  const r = resumen(plan)
  return (
    <article className={cn(TARJETA_PANEL, 'group has-[[data-abrir]:focus-visible]:outline-dash-blue relative overflow-hidden transition-colors hover:bg-surface-muted has-[[data-abrir]:focus-visible]:outline-2')}>
      <button type="button" data-abrir onClick={onAbrir} aria-label={`Open ${plan.nombre}`} className="absolute inset-0 rounded-lg focus-visible:outline-none" />
      <header className="flex items-center gap-3 px-4 py-3">
        <Avatar initials={inicialesDe(plan.profesional)} size={36} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[13px] font-bold text-ink">{plan.profesional}</span>
          <span className="block text-[11px] text-ink-muted">Dentist</span>
        </span>
        <Pill tone={r.tono} size="sm" className="shrink-0 whitespace-nowrap">{r.estado}</Pill>
      </header>
      <div className="bg-surface-subtle px-4 py-3">
        <p className="truncate text-[11px] font-medium text-ink-muted">{plan.tipo} · {r.procedimientos} procedures</p>
        <p className="mt-1 text-[13px] font-bold text-dash-blue group-hover:underline">{plan.nombre}</p>
        <span className="mt-2.5 block"><BarraAvance valor={r.avance} label={`${plan.nombre} progress`} /></span>
        <p className="mt-1.5 text-[11px] text-ink-faint">{r.nota}</p>
      </div>
      <footer className="flex flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
        <Dato label="Presented on" valor={fecha(plan.presentado)} icono={CalendarDays} />
        <Dato label="Total amount" valor={moneda(r.total)} icono={DollarSign} />
      </footer>
    </article>
  )
}

export function TreatmentsList() {
  const navigate = useNavigate()
  const { planes } = usePortal()
  const orden = [...planes].sort((a, b) => Number(b.casos.some((c) => c.estado === 'Pending')) - Number(a.casos.some((c) => c.estado === 'Pending')))
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader title="Treatment plans" />
      {orden.length === 0 ? (
        <Card><EmptyState icon={Archive} title="No treatment plans yet" detail="When your dentist presents a plan, you'll review it here." className="py-16" /></Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {orden.map((pl) => <PlanCard key={pl.id} plan={pl} onAbrir={() => navigate(`/treatments/${pl.id}`)} />)}
        </div>
      )}
    </div>
  )
}

export function TreatmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { planes, decidirCaso, paciente } = usePortal()
  const plan = planes.find((p) => p.id === id)
  const [tab, setTab] = useState(() => plan?.casos.find((c) => c.estado === 'Pending')?.id ?? plan?.casos[0]?.id ?? '')
  const [decision, setDecision] = useState<{ caso: Caso; d: 'Accepted' | 'Discarded' } | null>(null)

  if (!plan) return <Card><EmptyState icon={Archive} title="Treatment plan not found" accion={{ label: 'Back to treatment plans', onClick: () => navigate('/treatments') }} className="py-16" /></Card>

  const caso = plan.casos.find((c) => c.id === tab) ?? plan.casos[0]
  const pendientes = plan.casos.filter((c) => c.estado === 'Pending')
  const ultimoPendiente = decision?.d === 'Discarded' && pendientes.length === 1
  const otras = decision ? pendientes.filter((c) => c.id !== decision.caso.id) : []

  const t = totales(caso)
  /* Visor de documentos de la app a pantalla completa (como /documents/:id); con varias opciones, las Tabs de la app y
     una franja que las compara (design-reference/portal.md, "Treatment plans"). */
  return (
    <>
      <DocumentViewer
        title={plan.nombre}
        subtitle={`${plan.profesional} · Presented ${fecha(plan.presentado)}`}
        status={<Pill tone={TONO_CASO[caso.estado]}>{NOMBRE_CASO[caso.estado]}</Pill>}
        backLabel="Back to treatment plans"
        onBack={() => navigate('/treatments')}
        onPdf={() => window.print()}
        notice={caso.estado === 'Pending'
          ? pendientes.length > 1 ? `Review the ${plan.casos.length} options and choose one. Accepting one discards the others.` : 'Read the whole plan before deciding.'
          : { title: caso.estado === 'Accepted' ? 'You accepted this option.' : 'This option was discarded.', detail: caso.estado === 'Accepted' ? 'The consent form was sent to your documents.' : undefined }}
        noticeTone={caso.estado === 'Pending' ? 'info' : 'neutral'}
        footer={caso.estado === 'Pending' ? (
          <div className="ml-auto flex gap-3">
            <Button variant="secondary" size="md" onClick={() => setDecision({ caso, d: 'Discarded' })}><Ban /> Discard</Button>
            <Button size="md" onClick={() => setDecision({ caso, d: 'Accepted' })}><Check /> Accept</Button>
          </div>
        ) : undefined}
      >
        <div className="mx-auto mb-5 flex max-w-[calc(210mm+4px)] flex-col gap-3 px-0.5">
          {plan.casos.length > 1 && (
            <Tabs aria-label="Treatment options" fullWidth value={caso.id} onChange={setTab}
              tabs={plan.casos.map((c) => ({ value: c.id, label: c.nombre, icon: c.tipo === 'Recommended' ? Star : undefined }))} />
          )}
          <InnerCard className="grid grid-cols-2 gap-x-6 gap-y-3 bg-surface p-4 sm:grid-cols-4">
            <Dato label="Option" valor={caso.tipo} icono={caso.tipo === 'Recommended' ? Star : Layers} />
            <Dato label="Visits" valor={`${caso.visitas} · ${caso.procedimientos.length} procedures`} icono={CalendarDays} />
            <Dato label="Total amount" valor={moneda(t.total)} icono={DollarSign} />
            <Dato label="Your estimated portion" valor={moneda(t.paciente)} icono={Wallet} />
          </InnerCard>
        </div>
        <DocumentHtml html={hojaCaso(plan, caso, paciente)} title={`Dental Treatment Plan & Informed Consent - ${caso.nombre}`} />
      </DocumentViewer>

      {decision && (
        // Textos de CON-3191 (aceptar) y CON-3192 (descartar).
        <ConfirmDialog
          title={decision.d === 'Accepted' ? 'Accept this treatment plan?' : 'Discard this treatment plan?'}
          tone={decision.d === 'Accepted' ? 'primary' : 'danger'}
          confirmLabel={decision.d === 'Accepted' ? 'Accept' : 'Discard'}
          onCancel={() => setDecision(null)}
          onConfirm={() => {
            decidirCaso(plan.id, decision.caso.id, decision.d)
            aviso.ok(decision.d === 'Accepted'
              ? otras.length > 0
                ? 'The treatment plan has been successfully accepted. The other options were discarded, and the consent forms have been sent for your review.'
                : 'The treatment plan has been successfully accepted. The consent form has been sent for your review.'
              : ultimoPendiente
                ? 'Treatment plan discarded. All treatment decisions are now complete, consent forms have been sent for your review.'
                : 'Treatment plan discarded.')
            setDecision(null)
          }}
        >
          {decision.d === 'Accepted'
            ? otras.length > 0
              ? 'The other options in this group will be automatically discarded. This will complete the treatment decisions for this group and the corresponding consent forms will be sent to you.'
              : 'This will complete the treatment decisions for this group and the corresponding consent forms will be sent to you.'
            : ultimoPendiente
              ? 'This will discard all options in the group and complete your treatment decisions. The corresponding consent forms will be sent to you.'
              : 'You will no longer be able to choose it.'}
        </ConfirmDialog>
      )}
    </>
  )
}
