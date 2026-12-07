import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, ChevronRight, CircleCheck, LoaderCircle, Play, X } from 'lucide-react'
import { Deslizador, useHoverFluido } from '@/lib/movimiento'
import { cn } from '@/lib/utils'
import { CHIP_OPCION, CHIP_OPCION_LIBRE, SELECCIONADO, TARJETA_CON_BARRA } from '@/lib/estilos'
import { control } from '@/components/patients/form'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Chip } from '@/components/ui/chip'
import { ArcadaAnatomica } from '@/components/clinical/dental/ArcadaAnatomica'
import { EmptyState } from '@/components/ui/empty-state'
import { aviso } from '@/components/ui/toaster'
import { BarraAvance, Card, SectionHeader } from '@/components/portal/piezas'
import { usePortal, type Respuestas } from '@/data/store'
import { type Cuestionario, type Pregunta } from '@/data/portal'

/* Qué se responde, como TIPO_PREGUNTA de red-clone (data/workflows). */
const TIPO: Record<Pregunta['tipo'], string> = {
  yesno: 'Yes / No', single: 'Multiple option · one selection', multiple: 'Multiple option · multiple selection',
  number: 'Range number', text: 'Text', teeth: 'Multiple tooth selection',
}

/** Los dientes con el dibujo de arcadas de la app (Teeth & surface de red-clone): se tocan en el dibujo y quedan como Chips. */
function Dientes({ valor, onChange, soloLectura }: { valor: string[]; onChange: (v: string[]) => void; soloLectura?: boolean }) {
  const alternar = (d: string) => onChange(valor.includes(d) ? valor.filter((x) => x !== d) : [...valor, d])
  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-center rounded-lg border border-line-soft bg-surface-subtle py-4">
        <ArcadaAnatomica denticion="Permanent" marcados={valor} actual={null} onToggle={alternar} disabled={soloLectura} className="h-[300px]" />
      </div>
      <div className="flex min-h-8 flex-wrap gap-2" aria-live="polite">
        {valor.length
          ? [...valor].sort((a, b) => +a - +b).map((d) => <Chip key={d} removeLabel={`Remove tooth ${d}`} onRemove={soloLectura ? undefined : () => alternar(d)}>Tooth {d}</Chip>)
          : <span className="text-xs font-medium text-ink-faint">{soloLectura ? 'Not answered' : 'Tap one or more teeth on the arches.'}</span>}
      </div>
    </div>
  )
}

/* La pregunta como QuestionBlock de red-clone (Clinical mode › Workflows): card con barra (azul si está contestada), la
   pregunta y su tipo; las opciones, la escala y Yes / No son chips de la app (tocar el elegido lo saca). */
function PreguntaCampo({ p, valor, onChange, error, soloLectura }: { p: Pregunta; valor: string | string[] | undefined; onChange: (v: string | string[]) => void; error: boolean; soloLectura?: boolean }) {
  const lista = Array.isArray(valor) ? valor : []
  const uno = typeof valor === 'string' ? valor : ''
  const contestada = Array.isArray(valor) ? valor.length > 0 : !!uno
  const opciones = p.tipo === 'yesno' ? ['Yes', 'No']
    : p.tipo === 'number' ? Array.from({ length: (p.max ?? 10) - (p.min ?? 0) + 1 }, (_, i) => String((p.min ?? 0) + i))
      : p.opciones ?? []
  const elegir = (o: string) => (p.tipo === 'multiple' ? onChange(lista.includes(o) ? lista.filter((x) => x !== o) : [...lista, o]) : onChange(uno === o ? '' : o))
  return (
    <div className={cn(TARJETA_CON_BARRA, 'flex flex-col gap-2 px-3 py-2.5', error ? 'border-l-dash-bad-fg' : !contestada ? 'border-l-line-strong' : soloLectura ? 'border-l-dash-ok-fg' : 'border-l-dash-blue')}>
      <div>
        <p className="text-[12px] font-semibold text-ink">{p.texto}{!p.requerida && <span className="font-normal text-ink-muted"> (optional)</span>}</p>
        <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">{TIPO[p.tipo]}</p>
        {p.ayuda && !soloLectura && <p className="mt-1 text-[11px] text-ink-muted">{p.ayuda}</p>}
      </div>
      {p.tipo === 'text' && <textarea value={uno} onChange={(e) => onChange(e.target.value)} readOnly={soloLectura} rows={3} placeholder={soloLectura ? 'Not answered' : 'Enter text here...'} aria-label={p.texto} className={cn(control(), 'resize-none px-3 py-2')} />}
      {p.tipo === 'teeth' && <Dientes valor={lista} onChange={onChange} soloLectura={soloLectura} />}
      {opciones.length > 0 && (
        <div role="group" aria-label={p.texto} className="flex flex-wrap gap-1.5">
          {opciones.map((o) => {
            const on = p.tipo === 'multiple' ? lista.includes(o) : uno === o
            return (
              <button key={o} type="button" aria-pressed={on} disabled={soloLectura} onClick={() => elegir(o)} className={cn(CHIP_OPCION, 'max-sm:h-9 max-sm:text-[13px]', p.tipo === 'number' && 'min-w-8 px-0 tabular-nums max-sm:min-w-9', on ? SELECCIONADO : CHIP_OPCION_LIBRE, soloLectura && 'pointer-events-none')}>
                {o}
              </button>
            )
          })}
        </div>
      )}
      {error && <p role="alert" className="text-[11px] text-dash-bad-fg">This question is required.</p>}
    </div>
  )
}

/** Enviado, se ve entero como en Records › Treatment de la app: cada paso plegable (abiertos) con todas sus preguntas y lo elegido marcado (portal.md, "Questionnaire"). */
function Respondido({ q, respuestas, onSalir }: { q: Cuestionario; respuestas: Respuestas; onSalir: () => void }) {
  const [abiertos, setAbiertos] = useState(() => q.pasos.map((p) => p.nombre))
  const alternar = (n: string) => setAbiertos((a) => (a.includes(n) ? a.filter((x) => x !== n) : [...a, n]))
  return (
    <div className="flex min-h-[460px] flex-col">
      <Button variant="ghost" size="sm" onClick={onSalir} className="-ml-2 mb-3 self-start xl:hidden"><ArrowLeft /> All questionnaires</Button>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-line-soft pb-5">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-6 font-bold text-ink">{q.nombre}</h2>
          <p className="mt-1 text-[13px] text-ink-muted">{q.descripcion}</p>
        </div>
        <Pill tone="success">Completed</Pill>
      </div>
      <div className="mt-6 flex-1 self-stretch rounded-lg border border-line">
        {q.pasos.map((paso) => {
          const on = abiertos.includes(paso.nombre)
          return (
            <section key={paso.nombre} aria-label={paso.nombre} className="border-b border-line-soft last:border-0">
              <button type="button" aria-expanded={on} onClick={() => alternar(paso.nombre)} className={cn('flex w-full items-center gap-2 px-3 py-2.5 text-left text-[13px] text-ink focus-visible:outline-2 focus-visible:outline-dash-blue', on && 'bg-info-bg')}>
                <ChevronRight className={cn('size-4 shrink-0 transition-transform', on && 'rotate-90')} aria-hidden />
                <span className="flex-1 truncate">{paso.nombre}</span>
                <CircleCheck className="size-4 text-dash-ok-fg" role="img" aria-label="Step saved" />
              </button>
              {on && (
                <div className="flex flex-col gap-2 py-3 pr-3 pl-3 sm:pl-9">
                  {paso.preguntas.map((p) => <PreguntaCampo key={p.id} p={p} valor={respuestas[p.id]} onChange={() => {}} error={false} soloLectura />)}
                </div>
              )}
            </section>
          )
        })}
      </div>
      <div className="mt-10 flex justify-end border-t border-line-soft pt-5 max-sm:[&>button]:flex-1">
        <Button variant="secondary" onClick={onSalir}><X /> Close</Button>
      </div>
    </div>
  )
}

function Formulario({ q, onSalir }: { q: Cuestionario; onSalir: () => void }) {
  const { avance, guardarPaso, guardarBorrador } = usePortal()
  const [borrador, setBorrador] = useState<'guardando' | 'guardado' | null>(null)
  const av = avance(q.id)
  const [paso, setPaso] = useState(Math.min(av.pasosHechos, q.pasos.length - 1))
  const [resp, setResp] = useState<Respuestas>(av.respuestas)
  const [intento, setIntento] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const preguntas = q.pasos[paso].preguntas
  const falta = (p: Pregunta) => p.requerida && (resp[p.id] === undefined || resp[p.id] === '' || (Array.isArray(resp[p.id]) && !resp[p.id].length))
  const ultimo = paso === q.pasos.length - 1
  /* WCAG 3.3.7: medio segundo después de la última respuesta, queda guardada. */
  const tocado = useRef(false)
  useEffect(() => {
    if (!tocado.current) return
    setBorrador('guardando')
    const t = window.setTimeout(() => { guardarBorrador(q.id, resp); setBorrador('guardado') }, 500)
    return () => window.clearTimeout(t)
  }, [resp]) // eslint-disable-line react-hooks/exhaustive-deps
  const responder = (id: string, v: string | string[]) => { tocado.current = true; setResp((r) => ({ ...r, [id]: v })) }
  const raiz = useRef<HTMLDivElement>(null)
  const primero = useRef(true)
  /* Al pasar de paso, si el principio quedó arriba de la pantalla (celular), se vuelve a él. */
  useEffect(() => {
    if (primero.current) { primero.current = false; return }
    const r = raiz.current?.getBoundingClientRect()
    if (r && r.top < 0) raiz.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [paso])

  if (av.enviado) return <Respondido q={q} respuestas={av.respuestas} onSalir={onSalir} />

  const guardar = () => {
    setIntento(true)
    if (preguntas.some(falta)) return
    setGuardando(true)
    window.setTimeout(() => {
      guardarPaso(q.id, resp, paso, q.pasos.length)
      setGuardando(false)
      setIntento(false)
      if (ultimo) aviso.ok(`${q.nombre} submitted. Thank you!`)
      else { aviso.ok('Step saved'); setPaso((p) => p + 1) }
    }, 350)
  }

  return (
    <div ref={raiz} className="flex min-h-[460px] scroll-mt-3 flex-col">
      {/* Hasta xl la lista se esconde al abrir uno: la vuelta, arriba. */}
      <Button variant="ghost" size="sm" onClick={onSalir} className="-ml-2 mb-3 self-start xl:hidden"><ArrowLeft /> All questionnaires</Button>
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-line-soft pb-5">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-6 font-bold text-ink">{q.nombre}</h2>
          <p className="mt-1 text-[13px] text-ink-muted">{q.descripcion}</p>
        </div>
        {/* Sin stepper (Julián, 2026-12-02): sólo dónde está parado. */}
        <div className="flex flex-wrap items-center gap-2">
          {borrador && (
            <span role="status" className="flex items-center gap-1 text-[11px] text-ink-muted">
              {borrador === 'guardando' ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5 text-dash-ok-fg" />}
              {borrador === 'guardando' ? 'Saving…' : 'Draft saved'}
            </span>
          )}
          {q.pasos.length > 1 && <span className="rounded-full bg-surface-muted px-3 py-1 text-[12px] leading-5 text-ink-muted">Step {paso + 1} of {q.pasos.length} · <span className="font-semibold text-ink">{q.pasos[paso].nombre}</span></span>}
        </div>
      </div>
      <div key={paso} className="mt-6 flex max-w-2xl flex-1 flex-col gap-2 motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]">
        {preguntas.map((p) => <PreguntaCampo key={p.id} p={p} valor={resp[p.id]} onChange={(v) => responder(p.id, v)} error={intento && !!falta(p)} />)}
      </div>
      <div className="mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-line-soft pt-5 [&>button]:flex-1 sm:[&>button]:flex-none">
        {paso === 0 ? <Button variant="secondary" onClick={onSalir}><X /> Close</Button> : <Button variant="secondary" onClick={() => setPaso((p) => p - 1)}><ArrowLeft /> Return</Button>}
        <Button loading={guardando} onClick={guardar}><Check /> {ultimo ? 'Submit' : 'Save Step'}</Button>
      </div>
    </div>
  )
}

type Estado = 'Pending' | 'In Progress' | 'Completed'
const TONO: Record<Estado, PillTone> = { Pending: 'warning', 'In Progress': 'info', Completed: 'success' }

/** Una fila de la lista: estado en círculo, nombre con su pill, pasos hechos y la barra de avance. */
function FilaCuestionario({ q, activo, onElegir }: { q: Cuestionario; activo: boolean; onElegir: () => void }) {
  const { avance } = usePortal()
  const av = avance(q.id)
  const hechos = av.enviado ? q.pasos.length : av.pasosHechos
  const estado: Estado = av.enviado ? 'Completed' : hechos > 0 ? 'In Progress' : 'Pending'
  return (
    <li data-fluido="" className="relative">
      <button
        type="button" onClick={onElegir} aria-current={activo || undefined}
        className={cn('flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue', activo && 'bg-dash-count-bg')}
      >
        <span className={cn('mt-px flex size-7 shrink-0 items-center justify-center rounded-full', estado === 'Completed' ? 'bg-dash-ok-bg text-dash-ok-fg' : 'bg-dash-blue text-white')}>
          {estado === 'Completed' ? <Check className="size-3.5" strokeWidth={3} /> : <Play className="size-3 translate-x-px fill-current" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] font-semibold text-ink">{q.nombre}</span>
            <Pill tone={TONO[estado]} size="sm" className="shrink-0">{estado}</Pill>
          </span>
          <span className="mt-1 block text-[11px] text-ink-muted">{hechos} of {q.pasos.length} steps completed</span>
          <span className="mt-2 block"><BarraAvance valor={Math.round((hechos / q.pasos.length) * 100)} label={`${q.nombre} progress`} /></span>
        </span>
      </button>
    </li>
  )
}

export default function Questionnaires() {
  const { cuestionarios } = usePortal()
  const [params, setParams] = useSearchParams()
  const elegido = cuestionarios.find((q) => q.id === params.get('q'))
  const elegir = (id: string | null) => setParams(id ? { q: id } : {})
  const formulario = useRef<HTMLDivElement>(null)
  /* En celular y tablet la lista y el panel del paciente quedan arriba: se baja directo al formulario. */
  useEffect(() => {
    if (!elegido) return
    if (window.matchMedia('(min-width: 1280px)').matches) window.scrollTo({ top: 0 })
    else formulario.current?.scrollIntoView({ block: 'start' })
  }, [elegido])

  const lista = useRef<HTMLDivElement>(null)
  const hover = useHoverFluido(lista, '[data-fluido]')
  const grupo = (nombre: Cuestionario['grupo'], vacio: string) => {
    const items = cuestionarios.filter((q) => q.grupo === nombre)
    return (
      <section className="flex flex-col gap-1.5">
        <h2 className="px-3 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{nombre}</h2>
        {items.length === 0 ? <p className="px-3 py-3 text-[12px] text-ink-faint">{vacio}</p>
          : <ul className="flex flex-col gap-1">{items.map((q) => <FilaCuestionario key={q.id} q={q} activo={elegido?.id === q.id} onElegir={() => elegir(q.id)} />)}</ul>}
      </section>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <SectionHeader title="Questionnaire" />
      <div className="grid gap-5 xl:grid-cols-[288px_minmax(0,1fr)]">
        {/* Una sola card con los dos grupos y el resalte que se desliza entre filas (lib/movimiento), como los menús de la app. */}
        <Card className={cn('self-start p-3', elegido && 'max-xl:hidden')}>
          <div ref={lista} {...hover.handlers} className="relative flex flex-col gap-5 py-2">
            <Deslizador estado={hover.estado} className="rounded-lg bg-surface-muted" />
            {grupo('Encounter', 'Nothing to answer for your next visit.')}
            {grupo('Patient History', 'Your health history is up to date.')}
          </div>
        </Card>
        <div ref={formulario} className={cn('scroll-mt-3', !elegido && 'max-xl:hidden')}>
        <Card className="h-full p-6">
          {elegido ? <Formulario key={elegido.id} q={elegido} onSalir={() => elegir(null)} /> : (
            <EmptyState title="No Questionnaire Selected" detail="Select a questionnaire from the left panel to complete encounter-specific questions or edit the patient profile forms." className="h-full min-h-[420px]" />
          )}
        </Card>
        </div>
      </div>
    </div>
  )
}
