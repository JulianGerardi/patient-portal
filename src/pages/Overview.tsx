import { Link, useNavigate } from 'react-router-dom'
import { Archive, ArrowRight, CalendarDays, ClipboardList, FileText, Send, ShieldPlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Pill } from '@/components/ui/pill'
import { AppointmentCard, Card, DocumentRow, InnerCard, PanelHeader } from '@/components/portal/piezas'
import { HistoriaClinica } from '@/components/portal/HistoriaClinica'
import { useAccionesTurno } from '@/components/portal/acciones'
import { usePendientes, usePortal } from '@/data/store'
import { DERIVACIONES, HOY, SEGUROS, fecha, moneda } from '@/data/portal'

function Progreso({ hechos, total }: { hechos: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-slate" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={hechos}>
        <div className="h-full rounded-full bg-dash-blue transition-[width] duration-(--duracion-lenta)" style={{ width: `${(hechos / total) * 100}%` }} />
      </div>
      <span className="shrink-0 text-[11px] text-ink-muted">{hechos} of {total} steps</span>
    </div>
  )
}

export default function Overview() {
  const navigate = useNavigate()
  const p = usePortal()
  const { docs, planes, cuestionarios } = usePendientes()
  const acciones = useAccionesTurno()
  const proximos = p.turnos.filter((t) => t.fecha >= HOY && t.estado !== 'Cancelled').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const seguros = SEGUROS[p.paciente.id] ?? []
  const derivaciones = DERIVACIONES.filter((d) => d.paciente === p.paciente.id)
  const nombre = p.paciente.nombre.split(' ')[0]

  return (
    <div className="flex flex-col gap-5">
      <h1 className="sr-only">Overview</h1>
      <HistoriaClinica />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Card className="flex flex-col gap-4 p-5">
            <PanelHeader icon={Archive} title="Treatment plans to review" n={planes.length} texto={['plan to review', 'plans to review']} to="/treatments" />
            {planes.length === 0 ? (
              <EmptyState icon={Archive} title="Nothing to review" detail="When your dentist presents a treatment plan, it shows up here." className="py-6" />
            ) : planes.map((pl) => {
              const pendientes = pl.casos.filter((c) => c.estado === 'Pending')
              const desde = Math.min(...pendientes.map((c) => c.procedimientos.reduce((s, x) => s + x.monto - x.seguro, 0)))
              return (
                <InnerCard key={pl.id} className="flex flex-wrap items-center gap-3 p-3">
                  <span className={cn(CAJA_ICONO, 'size-9')}><Archive className="size-4" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-semibold text-ink">{pl.nombre}</p>
                      <Pill tone="warning" size="sm">Ready for your decision</Pill>
                    </div>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{pl.profesional} · Presented {fecha(pl.presentado)} · {pendientes.length} {pendientes.length === 1 ? 'option' : 'options'} from {moneda(desde)} est. your part</p>
                  </div>
                  <Button size="md" onClick={() => navigate(`/treatments/${pl.id}`)}>Review <ArrowRight /></Button>
                </InnerCard>
              )
            })}
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="flex flex-col gap-4 p-5">
              <PanelHeader icon={FileText} title="Documents to sign" n={docs.length} texto={['document to sign', 'documents to sign']} to="/documents" />
              {docs.length === 0 ? (
                <EmptyState icon={FileText} title="All signed" detail="You have no documents waiting for your signature." className="py-6" />
              ) : docs.map((d) => (
                <DocumentRow key={d.id} doc={d} accion={<Button variant="secondary" size="sm" onClick={() => navigate(`/documents/${d.id}`)}>Review</Button>} />
              ))}
            </Card>

            <Card className="flex flex-col gap-4 p-5">
              <PanelHeader icon={ClipboardList} title="Questionnaires" n={cuestionarios.length} texto={['questionnaire to complete', 'questionnaires to complete']} to="/questionnaires" />
              {cuestionarios.length === 0 ? (
                <EmptyState icon={ClipboardList} title="No questionnaires pending" detail="You're all set before your next visit." className="py-6" />
              ) : cuestionarios.map((q) => {
                const av = p.avance(q.id)
                return (
                  <Link key={q.id} to={`/questionnaires?q=${q.id}`} className="block rounded-lg focus-visible:outline-2 focus-visible:outline-dash-blue">
                    <InnerCard className="flex flex-col gap-2 p-3 transition-colors hover:bg-surface-muted">
                      <div className="flex items-center gap-2">
                        <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink">{q.nombre}</p>
                        <Pill tone={q.grupo === 'Encounter' ? 'info' : 'neutral'} size="sm">{q.grupo === 'Encounter' ? 'Before your visit' : 'Health history'}</Pill>
                      </div>
                      <Progreso hechos={av.pasosHechos} total={q.pasos.length} />
                    </InnerCard>
                  </Link>
                )
              })}
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="flex flex-col gap-4 p-5">
              <PanelHeader icon={ShieldPlus} title="Insurance" />
              {seguros.length === 0 ? <EmptyState icon={ShieldPlus} title="No insurance on file" detail="Bring your card to your next visit." className="py-6" /> : seguros.map((s) => (
                <InnerCard key={s.aseguradora + s.orden} className="p-3">
                  <div className="flex items-center gap-2">
                    <p className="flex-1 text-[13px] font-semibold text-ink">{s.aseguradora}</p>
                    <Pill tone="info" size="sm">{s.orden}</Pill>
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-[11px]">
                    {[['Plan', s.plan], ['Subscriber', s.titular], ['Relation to subscriber', s.relacion], ['Coverage period', s.vigencia]].map(([k, v]) => (
                      <div key={k}><dt className="text-ink-muted">{k}</dt><dd className="mt-0.5 text-[12px] text-ink">{v}</dd></div>
                    ))}
                  </dl>
                </InnerCard>
              ))}
            </Card>

            <Card className="flex flex-col gap-4 p-5">
              <PanelHeader icon={Send} title="Referrals" />
              {derivaciones.length === 0 ? <EmptyState icon={Send} title="No referrals" detail="If your dentist refers you to a specialist, you'll see it here." className="py-6" /> : derivaciones.map((r) => (
                <InnerCard key={r.id} className="flex items-center gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-ink">{r.especialista}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{r.especialidad} · Referred {fecha(r.fecha)}</p>
                  </div>
                  <Pill tone={r.estado === 'Scheduled' ? 'success' : 'info'} size="sm">{r.estado}</Pill>
                </InnerCard>
              ))}
            </Card>
          </div>
        </div>

        <Card className="flex flex-col gap-3 self-start p-4">
          <PanelHeader icon={CalendarDays} title="Upcoming" to="/appointments" />
          {proximos.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No upcoming appointments" detail={`Call us to book your next visit, ${nombre}.`} className="py-6" />
          ) : proximos.slice(0, 3).map((t) => <AppointmentCard key={t.id} turno={t} acciones={acciones.botones(t)} />)}
        </Card>
      </div>
      {acciones.dialogo}
    </div>
  )
}
