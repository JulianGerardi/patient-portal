import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, ArrowLeft, ArrowRight, Check, ChevronDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TABLA_MINI_ENCABEZADO, TABLA_MINI_FILA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { aviso } from '@/components/ui/toaster'
import { Card, InnerCard, SectionHeader } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { fecha, moneda, type Caso, type EstadoCaso, type Plan } from '@/data/portal'

const TONO_CASO: Record<EstadoCaso, PillTone> = { Pending: 'warning', Accepted: 'success', Discarded: 'neutral' }
const NOMBRE_CASO: Record<EstadoCaso, string> = { Pending: 'Pending', Accepted: 'Accepted', Discarded: 'Discarded' }

const totales = (c: Caso) => {
  const total = c.procedimientos.reduce((s, p) => s + p.monto, 0)
  const seguro = c.procedimientos.reduce((s, p) => s + p.seguro, 0)
  return { total, seguro, paciente: total - seguro }
}

const estadoPlan = (pl: Plan): { tono: PillTone; texto: string } =>
  pl.casos.some((c) => c.estado === 'Pending') ? { tono: 'warning', texto: 'Presented' }
    : pl.casos.some((c) => c.estado === 'Accepted') ? { tono: 'success', texto: 'Accepted' } : { tono: 'neutral', texto: 'Declined' }

export function TreatmentsList() {
  const navigate = useNavigate()
  const { planes } = usePortal()
  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Treatment plans" />
      {planes.length === 0 ? (
        <Card><EmptyState icon={Archive} title="No treatment plans yet" detail="When your dentist presents a plan, you'll review it here." className="py-16" /></Card>
      ) : planes.map((pl) => {
        const e = estadoPlan(pl)
        const aceptado = pl.casos.find((c) => c.estado === 'Accepted')
        return (
          <Card key={pl.id} className="flex flex-wrap items-center gap-4 p-5">
            <span className={cn(CAJA_ICONO, 'size-10')}><Archive className="size-5" /></span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[15px] font-bold text-ink">{pl.nombre}</h2>
                <Pill tone={e.tono} size="sm">{e.texto}</Pill>
              </div>
              <p className="mt-1 text-[12px] text-ink-muted">
                {pl.profesional} · Presented {fecha(pl.presentado)} · {pl.casos.length} {pl.casos.length === 1 ? 'option' : 'options'}
                {aceptado && <> · Guarantor portion {moneda(totales(aceptado).paciente)}</>}
              </p>
            </div>
            <Button variant={e.tono === 'warning' ? 'primary' : 'secondary'} size="md" onClick={() => navigate(`/treatments/${pl.id}`)}>
              {e.tono === 'warning' ? 'Review' : 'View'} <ArrowRight />
            </Button>
          </Card>
        )
      })}
    </div>
  )
}

function CasoCard({ caso, onDecidir }: { caso: Caso; onDecidir: (c: Caso, d: 'Accepted' | 'Discarded') => void }) {
  const [abierto, setAbierto] = useState(caso.estado === 'Pending')
  const t = totales(caso)
  const pendiente = caso.estado === 'Pending'
  return (
    <InnerCard className={cn('overflow-hidden', caso.estado === 'Accepted' && 'ring-1 ring-dash-ok-fg', caso.estado === 'Discarded' && 'opacity-70')}>
      <button type="button" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} className="flex w-full flex-wrap items-center gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-bold text-ink">{caso.nombre}</span>
            <Pill tone={caso.tipo === 'Recommended' ? 'info' : 'purple'} size="sm">{caso.tipo}</Pill>
            <Pill tone={TONO_CASO[caso.estado]} size="sm">{NOMBRE_CASO[caso.estado]}</Pill>
          </div>
          <p className="mt-1 text-[12px] text-ink-muted">{caso.procedimientos.length} procedures · {caso.visitas} visits</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-ink-muted">Guarantor portion</p>
          <p className="text-[17px] font-bold text-ink">{moneda(t.paciente)}</p>
        </div>
        <ChevronDown className={cn('size-4 text-ink-muted transition-transform', abierto && 'rotate-180')} />
      </button>
      {abierto && (
        <div className="border-t border-line-soft px-4 pt-4 pb-4">
          <p className="text-[13px] leading-relaxed text-ink-soft">{caso.resumen}</p>
          <div className="mt-4 overflow-x-auto rounded-md border border-line-row">
            <div className="min-w-[600px]">
              <div className={cn(TABLA_MINI_ENCABEZADO, 'grid grid-cols-[64px_minmax(0,1fr)_80px_50px_76px_76px_76px]')}>
                <span>CDT</span><span>Procedure</span><span>Tooth/Area</span><span>Phase</span><span className="text-right">Amount</span><span className="text-right">Pri Ins</span><span className="text-right">Patient</span>
              </div>
              {caso.procedimientos.map((p, i) => (
                <div key={i} className={cn(TABLA_MINI_FILA, 'grid grid-cols-[64px_minmax(0,1fr)_80px_50px_76px_76px_76px]')}>
                  <span className="font-semibold text-ink">{p.cdt}</span><span className="truncate" title={p.nombre}>{p.nombre}</span>
                  <span>{p.diente}</span><span>{p.fase}</span><span className="text-right">{moneda(p.monto)}</span><span className="text-right">{moneda(p.seguro)}</span><span className="text-right">{moneda(p.monto - p.seguro)}</span>
                </div>
              ))}
            </div>
          </div>
          <dl className="mt-4 ml-auto grid max-w-xs gap-1.5 text-[13px]">
            <div className="flex justify-between"><dt className="text-ink-muted">Case total</dt><dd className="text-ink">{moneda(t.total)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-muted">Insurance payment</dt><dd className="text-ink">− {moneda(t.seguro)}</dd></div>
            <div className="flex justify-between border-t border-line-soft pt-1.5 font-bold"><dt className="text-ink">Guarantor portion</dt><dd className="text-ink">{moneda(t.paciente)}</dd></div>
          </dl>
          {pendiente && (
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Button variant="secondary" size="md" onClick={() => onDecidir(caso, 'Discarded')}><X /> Discard Case</Button>
              <Button variant="success" size="md" onClick={() => onDecidir(caso, 'Accepted')}><Check /> Accept Case</Button>
            </div>
          )}
        </div>
      )}
    </InnerCard>
  )
}

export function TreatmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { planes, decidirCaso } = usePortal()
  const plan = planes.find((p) => p.id === id)
  const [decision, setDecision] = useState<{ caso: Caso; d: 'Accepted' | 'Discarded' } | null>(null)

  if (!plan) return <Card><EmptyState icon={Archive} title="Treatment plan not found" accion={{ label: 'Back to treatment plans', onClick: () => navigate('/treatments') }} className="py-16" /></Card>

  const pendientes = plan.casos.filter((c) => c.estado === 'Pending')
  const ultimoPendiente = decision?.d === 'Discarded' && pendientes.length === 1
  const otras = decision ? pendientes.filter((c) => c.id !== decision.caso.id) : []

  return (
    <div className="flex flex-col gap-5">
      <Link to="/treatments" className="flex w-fit items-center gap-1.5 text-[13px] text-ink-soft hover:text-ink"><ArrowLeft className="size-4" /> Treatment plans</Link>
      <div>
        <SectionHeader title={plan.nombre} />
        <p className="text-[13px] text-ink-muted">{plan.profesional} · Presented {fecha(plan.presentado)}</p>
      </div>
      <Card className="flex flex-col gap-3 p-5">
        {plan.casos.map((c) => <CasoCard key={c.id} caso={c} onDecidir={(caso, d) => setDecision({ caso, d })} />)}
      </Card>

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
    </div>
  )
}
