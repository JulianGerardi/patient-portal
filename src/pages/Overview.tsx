import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { EmptyState } from '@/components/ui/empty-state'
import { Alert } from '@/components/ui/alert'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { ShowMore } from '@/components/ui/show-more'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { aviso } from '@/components/ui/toaster'
import { TarjetaTurno } from '@/components/scheduling/TarjetaTurno'
import { ClinicalPopover } from '@/components/patients/ClinicalPopover'
import { Card, InnerCard, NOMBRE_ESTADO_DOC, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { ICONO_CATEGORIA, type Categoria } from '@/data/clinicalItems'
import { DERIVACIONES, HOY, fecha, type EstadoTurno, type Turno } from '@/data/portal'

type EstadoCuestionario = 'Pending' | 'In Progress' | 'Completed'

/* Home de Figma Platform Design (Patient Portal 3908:62011 y variantes) con las piezas del Patient Dashboard de red-clone
   (design-reference/portal.md, "Overview" y 4d). */

const CLINICAL: Categoria[] = ['Medication', 'Past surgery and hospitalization', 'Medical conditions', 'Allergies']
const TONO_TURNO: Record<EstadoTurno, PillTone> = { Proposed: 'warning', Booked: 'info', Cancelled: 'danger', Fulfilled: 'success', Waitlist: 'neutral' }

/** Título de bloque como en PatientDetail: 15px bold, la cuenta en Globo y un atajo opcional a la derecha. */
function Titulo({ children, n, texto, to }: { children: ReactNode; n?: number; texto?: [string, string]; to?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">
        {children}
        {n !== undefined && texto && <Globo n={n} texto={texto} sinTooltip />}
      </h2>
      {to && (
        <Link to={to} className="flex items-center gap-1 text-xs font-semibold text-dash-blue hover:underline">
          Go to <ArrowRight className="size-3.5" />
        </Link>
      )}
    </div>
  )
}

const TONO_CUESTIONARIO: Record<EstadoCuestionario, PillTone> = { Pending: 'warning', 'In Progress': 'info', Completed: 'success' }

/** Filas de 2 y de 3 como en Figma (5 → 2 + 3, 4 → 2 + 2): el tramo de grilla (de 6) de cada tarjeta. */
function tramos(n: number): string[] {
  const filas: number[] = []
  for (let k = n; k > 0;) {
    if (k === 4) { filas.push(2, 2); break }
    if (k <= 2) { filas.push(k); break }
    filas.push(3); k -= 3
  }
  return filas.sort((a, b) => a - b).flatMap((f) => Array(f).fill(f === 1 ? 'lg:col-span-6' : f === 2 ? 'lg:col-span-3' : 'lg:col-span-2'))
}

/** La tarjeta de cada ítem de Documents y Referral (Figma Home 3908:62011): card interna con ícono o avatar, pill y acción. */
function Item({ lead, nombre, pill, detalle, accion }: { lead: ReactNode; nombre: ReactNode; pill: ReactNode; detalle: ReactNode; accion?: ReactNode }) {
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

const ORDEN_DOC = { Pending: 0, Signed: 1, Rejected: 2, Expired: 3 } as const

export default function Overview() {
  const navigate = useNavigate()
  const p = usePortal()
  const [open, setOpen] = useState<{ label: Categoria; rect: DOMRect } | null>(null)
  const [cancelar, setCancelar] = useState<Turno | null>(null)

  // Sólo turnos de hoy en adelante y sin Waitlist (CON-3491).
  const turnos = p.turnos.filter((t) => t.fecha >= HOY && t.estado !== 'Waitlist').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const docs = [...p.documentos].sort((a, b) => ORDEN_DOC[a.estado] - ORDEN_DOC[b.estado] || b.creado.localeCompare(a.creado))
  const porFirmar = docs.filter((d) => d.estado === 'Pending').length
  const estadoDe = (id: string): EstadoCuestionario => p.avance(id).enviado ? 'Completed' : p.avance(id).pasosHechos > 0 ? 'In Progress' : 'Pending'
  const cuestionarios = [...p.cuestionarios].sort((a, b) => Number(estadoDe(a.id) === 'Completed') - Number(estadoDe(b.id) === 'Completed'))
  const spans = tramos(cuestionarios.length)
  const derivaciones = DERIVACIONES.filter((d) => d.paciente === p.paciente.id)

  return (
    <div className="flex flex-col gap-5">
      <h1 className="sr-only">Overview</h1>

      <div className="grid gap-4 lg:grid-cols-2">
        {CLINICAL.map((label) => {
          const Icon = ICONO_CATEGORIA[label]
          const activa = open?.label === label
          return (
            <Card key={label} className={cn(activa && TARJETA_SELECCIONADA)}>
              <button
                type="button"
                onClick={(e) => {
                  const rect = (e.currentTarget.closest('div') as HTMLElement).getBoundingClientRect()
                  setOpen((o) => (o?.label === label ? null : { label, rect }))
                }}
                aria-expanded={activa}
                className="flex w-full items-center gap-2.5 px-4 py-2"
              >
                <span className={cn(CAJA_ICONO, 'size-8')}><Icon className="size-4" /></span>
                <span className="truncate text-[13px] font-semibold text-ink">{label}</span>
                <Globo n={p.historia[label].length} texto={['item on record', 'items on record']} sinTooltip className="-ml-1.5 text-[13px]" />
                <ChevronDown className={cn('ml-auto size-4 shrink-0 text-ink-muted transition-transform', activa && 'rotate-180')} />
              </button>
            </Card>
          )
        })}
      </div>

      <Card className="flex flex-col gap-4 p-5">
        <Titulo to="/questionnaires">Questionnaire</Titulo>
        {cuestionarios.length === 0 ? (
          <EmptyState title="No questionnaires pending." className="py-6" />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {cuestionarios.map((q, i) => {
              const estado = estadoDe(q.id)
              const hechos = estado === 'Completed' ? q.pasos.length : p.avance(q.id).pasosHechos
              return (
                <InnerCard key={q.id} className={cn('flex flex-col gap-1.5 p-3', spans[i])}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-semibold text-ink">{q.nombre}</span>
                    <Pill tone={TONO_CUESTIONARIO[estado]} size="sm" className="shrink-0">{estado}</Pill>
                  </div>
                  <p className="text-[12px] leading-snug text-ink-muted">{q.descripcion}</p>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
                    <span className={cn('text-[11px]', estado === 'In Progress' ? 'text-dash-blue' : 'text-ink-muted')}>
                      {estado === 'Pending' ? `Estimated time: ${q.minutos} min` : `${hechos} of ${q.pasos.length} steps completed`}
                    </span>
                    <Button size="sm" variant={estado === 'Completed' ? 'secondary' : 'primary'} onClick={() => navigate(`/questionnaires?q=${q.id}`)}>
                      {estado === 'Pending' ? 'Start' : estado === 'In Progress' ? 'Continue' : 'View'}
                    </Button>
                  </div>
                </InnerCard>
              )
            })}
          </div>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex min-w-0 flex-col gap-3 p-4">
          <Titulo n={turnos.length} texto={['appointment', 'appointments']}>Appointments</Titulo>
          {turnos.length === 0 ? (
            <EmptyState title="No scheduled appointments." className="py-6" />
          ) : (
            <ShowMore total={turnos.length} limit={3} label="appointments" className="flex flex-col gap-2">
              {(n) => turnos.slice(0, n).map((t) => (
                <TarjetaTurno
                  key={t.id} tono={TONO_TURNO[t.estado]} etiqueta={t.estado} nombre={t.profesional} motivo={t.motivo}
                  cuando={`${fecha(t.fecha)} · ${t.hora}`} lugar={t.lugar}
                  acciones={(t.estado === 'Proposed' || t.estado === 'Booked') && (
                    <>
                      <Button variant="secondary" size="sm" onClick={() => setCancelar(t)}>Cancel</Button>
                      {t.estado === 'Proposed' && (
                        <Button size="sm" onClick={() => { p.cambiarTurno(t.id, 'Booked'); aviso.ok('The appointment has been successfully confirmed.') }}>
                          Confirm
                        </Button>
                      )}
                    </>
                  )}
                />
              ))}
            </ShowMore>
          )}
        </Card>

        <Card className="flex min-w-0 flex-col gap-3 p-4">
          <Titulo n={docs.length} texto={['document', 'documents']} to="/documents">Documents</Titulo>
          {docs.length === 0 ? (
            <EmptyState title="No documents pending." className="py-6" />
          ) : (
            <>
              {porFirmar > 0 && <Alert title={`${porFirmar} ${porFirmar === 1 ? 'document' : 'documents'} waiting for your review`} />}
              <ShowMore total={docs.length} limit={4} label="documents" className="flex flex-col gap-2">
                {(n) => docs.slice(0, n).map((d) => (
                  <Item
                    key={d.id}
                    lead={<span className={cn(CAJA_ICONO, 'size-8')}><FileText className="size-4" /></span>}
                    nombre={<span className="line-clamp-2 text-[12px] leading-4 font-semibold text-ink">{d.nombre}</span>}
                    pill={<Pill tone={TONO_DOCUMENTO[d.estado]} size="sm" className="shrink-0">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>}
                    detalle={`Assigned: ${fecha(d.creado)}`}
                    accion={d.estado !== 'Expired' && (
                      <Button size="sm" onClick={() => navigate(`/documents/${d.id}`)}>{d.estado === 'Pending' ? 'Sign' : 'Review'}</Button>
                    )}
                  />
                ))}
              </ShowMore>
            </>
          )}
        </Card>

        <Card className="flex min-w-0 flex-col gap-3 p-4">
          <Titulo n={derivaciones.length} texto={['referral', 'referrals']}>Referral</Titulo>
          {derivaciones.length === 0 ? (
            <EmptyState title="No referrals pending." className="py-6" />
          ) : (
            <div className="flex flex-col gap-2">
              {derivaciones.map((r) => (
                <Item
                  key={r.id}
                  lead={<Avatar initials={inicialesDe(r.especialista)} size={32} />}
                  nombre={
                    <>
                      <span className="flex items-center gap-1.5 text-[12px] leading-4 font-semibold text-ink">
                        <span className="line-clamp-2">{r.especialista} - {r.especialidad}</span>
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-dash-ok-fg" />
                      </span>
                      <span className="block truncate text-[11px] text-ink-muted">{r.deriva}</span>
                    </>
                  }
                  pill={<Pill tone={r.estado === 'Scheduled' ? 'success' : 'warning'} size="sm" className="shrink-0">{r.estado}</Pill>}
                  detalle={`Expiration Date: ${fecha(r.vence)}`}
                />
              ))}
            </div>
          )}
        </Card>
      </div>

      {open && (
        <ClinicalPopover
          title={open.label} anchor={open.rect} items={p.historia[open.label]}
          onClose={() => setOpen(null)}
        />
      )}
      {cancelar && (
        <ConfirmDialog
          title="Cancel appointment?" tone="danger" confirmLabel="Yes, cancel" cancelLabel="Keep appointment"
          onCancel={() => setCancelar(null)}
          onConfirm={() => { p.cambiarTurno(cancelar.id, 'Cancelled'); aviso.ok('Your appointment has been cancelled.'); setCancelar(null) }}
        >
          {cancelar.motivo} on {fecha(cancelar.fecha)} · {cancelar.hora} will be cancelled.
        </ConfirmDialog>
      )}
    </div>
  )
}
