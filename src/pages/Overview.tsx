import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronDown, ClipboardList } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Globo } from '@/components/ui/globo'
import { EmptyState } from '@/components/ui/empty-state'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { aviso } from '@/components/ui/toaster'
import { Panel, TITULO_PEGADO } from '@/components/dashboard/primitives'
import { ClinicalPopover } from '@/components/patients/ClinicalPopover'
import { BarraAvance, Card, FilaPlegable, FilaToque, InnerCard, ListaScroll, useEsCelular, Saliente, useConSalida, NOMBRE_ESTADO_DOC, TarjetaDocumento, TurnoAgenda, BotonesTurno, CancelarTurno, LlamarClinica, TONO_TURNO } from '@/components/portal/piezas'
import { FilterMenu } from '@/components/ui/filter-menu'
import { usePortal } from '@/data/store'
import { SaludoPaciente } from '@/components/portal/paciente'
import { ICONO_CATEGORIA, type Categoria } from '@/data/clinicalItems'
import { DERIVACIONES, HOY, fecha, type Turno } from '@/data/portal'

type EstadoCuestionario = 'Pending' | 'In Progress' | 'Completed'

/* Home de Figma Platform Design (Patient Portal 3908:62011 y variantes) con las piezas del Patient Dashboard de red-clone
   (design-reference/portal.md, "Overview" y 4d). */

const CLINICAL: Categoria[] = ['Medication', 'Past surgery and hospitalization', 'Medical conditions', 'Allergies']

/** "View all" a la derecha del título del Panel, como "View all notifications" de la campana de red-clone. */
function VerTodo({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} aria-label={`View all ${label}`} className="flex items-center gap-1 text-[13px] font-semibold text-dash-blue hover:underline">
      View all <ArrowRight className="size-3.5" />
    </Link>
  )
}

const TONO_CUESTIONARIO: Record<EstadoCuestionario, PillTone> = { Pending: 'warning', 'In Progress': 'info', Completed: 'success' }

const ORDEN_DOC = { Pending: 0, Signed: 1, Rejected: 2, Expired: 3 } as const

/* Questionnaire dividido como en su página (View all): Encounter y Patient History. */
const GRUPOS = [['Encounter', 'Nothing to answer for your next visit.'], ['Patient History', 'Your health history is up to date.']] as const

/* Filtros de los paneles (FilterMenu de la app, portal.md "Overview"): opciones con cuántas hay, sin elegir nada pasa todo. */
const opciones = (vals: string[]) => [...new Set(vals)].map((value) => ({ value, count: vals.filter((v) => v === value).length }))
const pasa = (elegidos: string[], v: string) => elegidos.length === 0 || elegidos.includes(v)
const SIN_RESULTADOS = <EmptyState title="No results match your filters" className="py-6" />

/* Needs your attention reemplaza al banner de tareas en el celular: lleva su amarillo (portal.md, "Celular (8)"). */
const AMARILLO = 'bg-warn-bg text-attn-fg'

/** Celular: lo pendiente primero, filas que se tocan enteras; el turno propuesto se confirma ahí mismo y los
   cuestionarios van juntos en una fila (portal.md, "Celular (2)"). */
function Pendientes({ onCancelar }: { onCancelar: (t: Turno) => void }) {
  const p = usePortal()
  const de = (pre: string) => p.pendientes.filter((t) => t.id.startsWith(pre))
  const qs = de('q-')
  const filas = [...de('turno-'), ...de('doc-'), ...de('plan-'), ...(qs.length > 1 ? [{
    ...qs[0], id: 'q-todos', titulo: `${qs.length} questionnaires to complete`, detalle: qs.map((q) => q.detalle.split(' — ')[0]).join(', '), to: '/questionnaires',
  }] : qs)]
  const vista = useConSalida(filas)
  /* Sin nada pendiente: un tilde que se dibuja y el próximo turno. */
  const proximo = p.turnos.filter((x) => x.fecha >= HOY && x.estado === 'Booked').sort((a, b) => a.fecha.localeCompare(b.fecha))[0]
  const cabeza = (t: (typeof filas)[number]) => (
    <>
      <span className={cn(CAJA_ICONO, AMARILLO, 'size-8')}><t.icon className="size-4" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] leading-5 font-semibold text-ink">{t.titulo}</span>
        <span className="line-clamp-2 text-[12px] leading-snug text-ink-muted">{t.detalle}</span>
      </span>
    </>
  )
  return (
    <Panel title={<span className={cn('flex items-center gap-2', vista.length > 0 && 'text-attn-fg')}>Needs your attention <Globo n={filas.length} texto={['thing to do', 'things to do']} /></span>}
      className={cn(TITULO_PEGADO, 'md:hidden', vista.length > 0 && 'border border-warn-fg/25 bg-warn-bg')} bodyClassName="gap-2 pt-0">
      {vista.length === 0 ? (
        <div role="status" className="flex flex-col items-center gap-2 py-6 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-dash-ok-bg text-dash-ok-fg motion-safe:animate-[paso-check_var(--duracion-lenta)_cubic-bezier(0.34,1.56,0.64,1)_both]">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M20 6 9 17l-5-5" pathLength={1} className="[stroke-dasharray:1] motion-safe:animate-[tilde-dibuja_var(--duracion-lenta)_var(--ease-fluido)_120ms_both]" />
            </svg>
          </span>
          <p className="text-[15px] font-bold text-ink">You&apos;re all set</p>
          <p className="max-w-[260px] text-[12px] text-ink-muted">
            {proximo ? <>Your next visit: <span className="font-semibold text-ink">{proximo.motivo}</span>, {fecha(proximo.fecha)} · {proximo.hora}.</> : 'Nothing to do right now. We\'ll let you know when something comes up.'}
          </p>
        </div>
      ) : (
        <ListaScroll label="Things to do">
          {vista.map(({ x: t, saliendo }) => {
            const turno = p.turnos.find((x) => `turno-${x.id}` === t.id)
            return (
              <Saliente key={t.id} saliendo={saliendo}>
              <InnerCard className="overflow-hidden">
                {turno ? (
                  <div className="flex flex-col gap-2.5 p-3">
                    <div className="flex items-start gap-2.5">{cabeza(t)}</div>
                    <div className="flex gap-2 pl-[42px] [&>button]:flex-1">
                      <Button variant="secondary" size="sm" onClick={() => onCancelar(turno)}>Cancel</Button>
                      <Button size="sm" onClick={() => { p.cambiarTurno(turno.id, 'Booked'); aviso.ok('The appointment has been successfully confirmed.') }}>Confirm</Button>
                    </div>
                  </div>
                ) : (
                  <FilaToque icon={t.icon} titulo={t.titulo} sub={t.detalle} to={t.to} tonoIcono={AMARILLO} />
                )}
              </InnerCard>
              </Saliente>
            )
          })}
        </ListaScroll>
      )}
    </Panel>
  )
}

export default function Overview() {
  const navigate = useNavigate()
  const p = usePortal()
  const celular = useEsCelular()
  const [open, setOpen] = useState<{ label: Categoria; rect: DOMRect } | null>(null)
  const [cancelar, setCancelar] = useState<Turno | null>(null)

  // Sólo turnos de hoy en adelante y sin Waitlist (CON-3491).
  const turnos = p.turnos.filter((t) => t.fecha >= HOY && t.estado !== 'Waitlist').sort((a, b) => a.fecha.localeCompare(b.fecha))
  const docs = [...p.documentos].sort((a, b) => ORDEN_DOC[a.estado] - ORDEN_DOC[b.estado] || b.creado.localeCompare(a.creado))
  const estadoDe = (id: string): EstadoCuestionario => p.avance(id).enviado ? 'Completed' : p.avance(id).pasosHechos > 0 ? 'In Progress' : 'Pending'
  const cuestionarios = [...p.cuestionarios].sort((a, b) => Number(estadoDe(a.id) === 'Completed') - Number(estadoDe(b.id) === 'Completed'))
  const derivaciones = DERIVACIONES.filter((d) => d.paciente === p.paciente.id)
  const [fTurno, setFTurno] = useState<string[]>([]), [fProf, setFProf] = useState<string[]>([])
  const [fDoc, setFDoc] = useState<string[]>([]), [fDe, setFDe] = useState<string[]>([])
  const [fRef, setFRef] = useState<string[]>([]), [fEsp, setFEsp] = useState<string[]>([])
  const turnosVista = turnos.filter((t) => pasa(fTurno, t.estado) && pasa(fProf, t.profesional))
  const docsVista = docs.filter((d) => pasa(fDoc, NOMBRE_ESTADO_DOC[d.estado]) && pasa(fDe, d.profesional))
  const refsVista = derivaciones.filter((r) => pasa(fRef, r.estado) && pasa(fEsp, r.especialidad))

  return (
    <div className="flex flex-col gap-5">
      <h1 className="sr-only">Overview</h1>
      <SaludoPaciente />
      <Pendientes onCancelar={setCancelar} />

      {/* La historia clínica: en el celular vive en More (portal.md, "Celular (8)"). */}
      <div className="grid gap-4 max-md:hidden lg:grid-cols-2">
        {CLINICAL.map((label) => {
          const Icon = ICONO_CATEGORIA[label]
          const activa = open?.label === label
          return (
            <Card key={label} className={cn('min-w-0', activa && TARJETA_SELECCIONADA)}>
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

      <Panel title="Questionnaire" controls={<VerTodo to="/questionnaires" label="questionnaires" />} className={cn(TITULO_PEGADO, 'max-md:order-1')} bodyClassName="pt-0">
        {cuestionarios.length === 0 ? (
          <EmptyState title="No questionnaires pending." className="py-6" />
        ) : (
          <div className="flex flex-col gap-4">
            {GRUPOS.map(([grupo, vacio]) => {
              const items = cuestionarios.filter((q) => q.grupo === grupo)
              return (
              <section key={grupo} className="flex flex-col gap-2">
                <h3 className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{grupo}</h3>
                {items.length === 0 ? <p className="text-[12px] text-ink-faint">{vacio}</p> : celular ? (
                  /* Celular: filas compactas como Needs your attention, sin descripción ni botón (portal.md, "Celular (8)"). */
                  <div className="flex flex-col gap-2">
                    {items.map((q) => {
                      const estado = estadoDe(q.id)
                      const hechos = estado === 'Completed' ? q.pasos.length : p.avance(q.id).pasosHechos
                      return (
                        <InnerCard key={q.id} className="overflow-hidden">
                          <FilaToque icon={ClipboardList} titulo={q.nombre} to={`/questionnaires?q=${q.id}`}
                            sub={estado === 'Completed' ? 'Submitted' : estado === 'Pending' ? `${q.minutos} min to complete` : `${hechos} of ${q.pasos.length} steps completed`}
                            pill={<Pill tone={TONO_CUESTIONARIO[estado]} size="sm" className="shrink-0">{estado}</Pill>} />
                        </InnerCard>
                      )
                    })}
                  </div>
                ) : (
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((q) => {
              const estado = estadoDe(q.id)
              const hechos = estado === 'Completed' ? q.pasos.length : p.avance(q.id).pasosHechos
              return (
                <InnerCard key={q.id} className="flex flex-col gap-2 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[12px] leading-4 font-semibold text-ink">{q.nombre}</span>
                    <Pill tone={TONO_CUESTIONARIO[estado]} size="sm" className="shrink-0">{estado}</Pill>
                  </div>
                  <p className="text-[11px] leading-snug text-ink-muted">{q.descripcion}</p>
                  {/* El avance como Progress de los workflows de la app (WorkflowProgress): BarraAvance y "N of M steps completed". */}
                  <div className="mt-auto flex items-end gap-4 pt-1">
                    <span className="min-w-0 flex-1">
                      <BarraAvance valor={Math.round((hechos / q.pasos.length) * 100)} label={`${q.nombre} progress`} />
                      <span className="mt-1.5 block text-[11px] text-ink-faint">
                        {hechos} of {q.pasos.length} steps completed{estado === 'Pending' && ` · ${q.minutos} min`}
                      </span>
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
              </section>
              )
            })}
          </div>
        )}
      </Panel>

      <div className="grid gap-5 max-md:contents lg:grid-cols-3">
        <Panel title={<>Appointments <Globo n={turnosVista.length} texto={['appointment', 'appointments']} /></>}
          controls={<>{/* Celular: los turnos a pantalla completa, con los pasados (portal.md, "Celular (6)"). */}<span className="md:hidden"><VerTodo to="/appointments" label="appointments" /></span>{turnos.length > 0 && <FilterMenu label="Filter appointments" size="sm" groups={[
            { title: 'Status', options: opciones(turnos.map((t) => t.estado)), value: fTurno, onChange: setFTurno },
            { title: 'Provider', options: opciones(turnos.map((t) => t.profesional)), value: fProf, onChange: setFProf },
          ]} />}</>}
          className={cn(TITULO_PEGADO, 'min-w-0')} bodyClassName="gap-2 pt-0">
          {turnos.length === 0 ? (
            <>
              <EmptyState title="No scheduled appointments." className="py-6" />
              <LlamarClinica />
            </>
          ) : turnosVista.length === 0 ? SIN_RESULTADOS : (
            <ListaScroll label="Appointments" verTodo="/appointments">
              {turnosVista.map((t) => (
                <TurnoAgenda
                  key={t.id} t={t} tono={TONO_TURNO[t.estado]}
                  acciones={<BotonesTurno t={t} onCancelar={setCancelar} />}
                />
              ))}
            </ListaScroll>
          )}
        </Panel>

        <Panel title={<>Documents <Globo n={docsVista.length} texto={['document', 'documents']} /></>}
          controls={docs.length > 0 && <FilterMenu label="Filter documents" size="sm" groups={[
            { title: 'Status', options: opciones(docs.map((d) => NOMBRE_ESTADO_DOC[d.estado])), value: fDoc, onChange: setFDoc },
            { title: 'From', options: opciones(docs.map((d) => d.profesional)), value: fDe, onChange: setFDe },
          ]} />} className={cn(TITULO_PEGADO, 'min-w-0')} bodyClassName="gap-2 pt-0">
          {docs.length === 0 ? (
            <EmptyState title="No documents pending." className="py-6" />
          ) : docsVista.length === 0 ? SIN_RESULTADOS : (
            <ListaScroll label="Documents" verTodo="/documents">
              {docsVista.map((d) => <TarjetaDocumento key={d.id} d={d} onAbrir={() => navigate(`/documents/${d.id}`)} />)}
            </ListaScroll>
          )}
        </Panel>

        <Panel title={<>Referral <Globo n={refsVista.length} texto={['referral', 'referrals']} /></>}
          controls={derivaciones.length > 0 && <FilterMenu label="Filter referrals" size="sm" groups={[
            { title: 'Status', options: opciones(derivaciones.map((r) => r.estado)), value: fRef, onChange: setFRef },
            { title: 'Specialty', options: opciones(derivaciones.map((r) => r.especialidad)), value: fEsp, onChange: setFEsp },
          ]} />}
          className={cn(TITULO_PEGADO, 'min-w-0 max-md:order-2')} bodyClassName="gap-2 pt-0">
          {derivaciones.length === 0 ? (
            <EmptyState title="No referrals pending." className="py-6" />
          ) : refsVista.length === 0 ? SIN_RESULTADOS : (
            <ListaScroll label="Referrals">
              {refsVista.map((r) => {
                const tono = r.estado === 'Scheduled' ? 'success' : 'warning'
                return (
                  <FilaPlegable
                    key={r.id} tono={tono} titulo={r.especialista}
                    lead={<Avatar initials={inicialesDe(r.especialista)} size={32} />}
                    sub={<span className="truncate">{r.especialidad}</span>}
                    pill={<Pill tone={tono} size="sm" className="shrink-0">{r.estado}</Pill>}
                  >
                    <span><span className="text-ink-muted">Referred by </span>{r.deriva}</span>
                    <span><span className="text-ink-muted">Sent: </span>{fecha(r.fecha)}</span>
                    <span><span className="text-ink-muted">Expiration Date: </span>{fecha(r.vence)}</span>
                  </FilaPlegable>
                )
              })}
            </ListaScroll>
          )}
        </Panel>
      </div>

      {open && (
        <ClinicalPopover
          title={open.label} anchor={open.rect} items={p.historia[open.label]}
          onClose={() => setOpen(null)}
        />
      )}
      <CancelarTurno t={cancelar} onClose={() => setCancelar(null)} />
    </div>
  )
}
