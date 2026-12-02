import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CalendarDays, ChevronDown, ClipboardList, FileSignature, FileText, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { EmptyState } from '@/components/ui/empty-state'
import { ShowMore } from '@/components/ui/show-more'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { aviso } from '@/components/ui/toaster'
import { TarjetaTurno } from '@/components/scheduling/TarjetaTurno'
import { ClinicalPopover } from '@/components/patients/ClinicalPopover'
import { ClinicalItemModal } from '@/components/patients/ClinicalItemModal'
import { Card, NOMBRE_ESTADO_DOC, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { ICONO_CATEGORIA, type Categoria, type ClinicalItem } from '@/data/clinicalItems'
import { DERIVACIONES, HOY, fecha, type EstadoTurno, type Turno } from '@/data/portal'

/* El Overview del original: historia clínica, Questionnaires y Appointments · Documents · Referrals, con las piezas del
   Patient Dashboard de red-clone (design-reference/portal.md, "Overview"). */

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

/** Una fila de lista, la de Pending documents de red-clone: ícono, nombre con pill, detalle y la acción. */
function Fila({ icon: Icon, nombre, pill, detalle, accion }: { icon: LucideIcon; nombre: string; pill?: ReactNode; detalle: string; accion?: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
      <span className={cn(CAJA_ICONO, 'size-9')}><Icon className="size-4" /></span>
      <span className="min-w-0 flex-1 basis-40">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-ink">{nombre}</span>
          {pill}
        </span>
        <span className="block truncate text-[12px] text-ink-muted">{detalle}</span>
      </span>
      {accion && <span className="ml-auto shrink-0">{accion}</span>}
    </li>
  )
}

const LISTA = 'shadow-hairline flex flex-col divide-y divide-line-soft rounded-lg'

export default function Overview() {
  const navigate = useNavigate()
  const p = usePortal()
  const [open, setOpen] = useState<{ label: Categoria; rect: DOMRect } | null>(null)
  const [clinico, setClinico] = useState<{ cat: Categoria; item?: ClinicalItem } | null>(null)
  const [cancelar, setCancelar] = useState<Turno | null>(null)

  // Sólo turnos de hoy en adelante y sin Waitlist (CON-3491).
  const turnos = p.turnos.filter((t) => t.fecha >= HOY && t.estado !== 'Waitlist').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const docs = p.documentos.filter((d) => d.estado === 'Pending')
  const cuestionarios = p.cuestionarios.filter((q) => !p.avance(q.id).enviado)
  const derivaciones = DERIVACIONES.filter((d) => d.paciente === p.paciente.id)

  const borrar = (cat: Categoria) => (it: ClinicalItem) => {
    const i = p.historia[cat].findIndex((x) => x.id === it.id)
    p.borrarItem(cat, it.id)
    aviso.ok(`${it.name} was removed from ${cat}.`, { label: 'Undo', onClick: () => p.restaurarItem(cat, it, i) })
  }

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
        <Titulo n={cuestionarios.length} texto={['questionnaire pending', 'questionnaires pending']} to="/questionnaires">Questionnaires</Titulo>
        {cuestionarios.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No questionnaires pending." className="py-6" />
        ) : (
          <ul className={LISTA}>
            {cuestionarios.map((q) => {
              const hechos = p.avance(q.id).pasosHechos
              return (
                <Fila
                  key={q.id} icon={ClipboardList} nombre={q.nombre}
                  pill={<Pill tone="neutral" size="sm">{q.grupo === 'Encounter' ? 'Encounter' : 'Patient History'}</Pill>}
                  detalle={`${hechos} of ${q.pasos.length} ${q.pasos.length === 1 ? 'step' : 'steps'} completed`}
                  accion={<Button size="sm" onClick={() => navigate(`/questionnaires?q=${q.id}`)}>{hechos > 0 ? 'Continue' : 'Start'}</Button>}
                />
              )
            })}
          </ul>
        )}
      </Card>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex min-w-0 flex-col gap-3 p-4">
          <Titulo n={turnos.length} texto={['appointment', 'appointments']}>Appointments</Titulo>
          {turnos.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No appointments found" className="py-6" />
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
                          Confirm appointment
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
          <Titulo n={docs.length} texto={['document pending', 'documents pending']} to="/documents">Documents</Titulo>
          {docs.length === 0 ? (
            <EmptyState icon={FileText} title="No documents found" className="py-6" />
          ) : (
            <ShowMore total={docs.length} limit={3} label="documents" className={LISTA}>
              {(n) => docs.slice(0, n).map((d) => (
                <Fila
                  key={d.id} icon={FileSignature} nombre={d.nombre}
                  pill={<Pill tone={TONO_DOCUMENTO[d.estado]} size="sm">{NOMBRE_ESTADO_DOC[d.estado]}</Pill>}
                  detalle={`Date: ${fecha(d.creado)}`}
                  accion={<Button variant="secondary" size="sm" onClick={() => navigate(`/documents/${d.id}`)}>View</Button>}
                />
              ))}
            </ShowMore>
          )}
        </Card>

        <Card className="flex min-w-0 flex-col gap-3 p-4">
          <Titulo n={derivaciones.length} texto={['referral', 'referrals']}>Referrals</Titulo>
          {derivaciones.length === 0 ? (
            <EmptyState icon={ICONO_CATEGORIA.Referrals} title="No referrals found" className="py-6" />
          ) : (
            <ul className={LISTA}>
              {derivaciones.map((r) => (
                <Fila
                  key={r.id} icon={ICONO_CATEGORIA.Referrals} nombre={r.especialista}
                  pill={<Pill tone={r.estado === 'Scheduled' ? 'success' : 'info'} size="sm">{r.estado}</Pill>}
                  detalle={`${r.especialidad} · ${fecha(r.fecha)}`}
                />
              ))}
            </ul>
          )}
        </Card>
      </div>

      {open && (
        <ClinicalPopover
          title={open.label} anchor={open.rect} items={p.historia[open.label]}
          onAdd={() => setClinico({ cat: open.label })}
          onEdit={(it) => setClinico({ cat: open.label, item: it })}
          onDelete={borrar(open.label)}
          onClose={() => setOpen(null)}
        />
      )}
      {clinico && (
        <ClinicalItemModal categoria={clinico.cat} item={clinico.item} onGuardar={(it) => p.guardarItem(clinico.cat, it)} onClose={() => setClinico(null)} />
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
