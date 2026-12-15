import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, CircleCheck, ClipboardList, ListChecks, LoaderCircle, Pencil, Play, X } from 'lucide-react'
import { Deslizador, useHoverFluido } from '@/lib/movimiento'
import { useMedia } from '@/lib/media'
import { cn } from '@/lib/utils'
import { CHIP_OPCION, CHIP_OPCION_LIBRE, SELECCIONADO, TARJETA_CON_BARRA } from '@/lib/estilos'
import { control } from '@/components/patients/form'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { Chip } from '@/components/ui/chip'
import { EmptyState } from '@/components/ui/empty-state'
import { ArcadaAnatomica } from '@/components/clinical/dental/ArcadaAnatomica'
import { aviso } from '@/components/ui/toaster'
import { BarraAvance, COLUMNA, Card, Resumen, SectionHeader, useVolver } from '@/components/portal/piezas'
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
   pregunta y su tipo; las opciones, la escala y Yes / No son chips de la app (tocar el elegido lo saca). De a una, la escala
   va en una grilla de 6 (11 si entra) (portal.md, "Celular (21)" e "Igualar (3)"). */
function PreguntaCampo({ p, valor, onChange, error, soloLectura, grande, enLinea }: { p: Pregunta; valor: string | string[] | undefined; onChange: (v: string | string[]) => void; error: boolean; soloLectura?: boolean; grande?: boolean; enLinea?: boolean }) {
  const lista = Array.isArray(valor) ? valor : []
  const uno = typeof valor === 'string' ? valor : ''
  const contestada = Array.isArray(valor) ? valor.length > 0 : !!uno
  const opciones = p.tipo === 'yesno' ? ['Yes', 'No']
    : p.tipo === 'number' ? Array.from({ length: (p.max ?? 10) - (p.min ?? 0) + 1 }, (_, i) => String((p.min ?? 0) + i))
      : p.opciones ?? []
  const elegir = (o: string) => (p.tipo === 'multiple' ? onChange(lista.includes(o) ? lista.filter((x) => x !== o) : [...lista, o]) : onChange(uno === o ? '' : o))
  return (
    <div className={cn(TARJETA_CON_BARRA, 'flex flex-col gap-2 px-3 py-2.5', grande && 'gap-3 px-4 py-4', error ? 'border-l-dash-bad-fg' : !contestada ? 'border-l-line-strong' : soloLectura ? 'border-l-dash-ok-fg' : 'border-l-dash-blue')}>
      <div>
        <p className={cn('text-[12px] font-semibold text-ink', grande && 'text-[16px] leading-snug')}>{p.texto}{!p.requerida && <span className="font-normal text-ink-muted"> (optional)</span>}</p>
        <p className="text-[10px] font-semibold tracking-wide text-ink-muted uppercase">{TIPO[p.tipo]}</p>
        {p.ayuda && !soloLectura && <p className="mt-1 text-[11px] text-ink-muted">{p.ayuda}</p>}
      </div>
      {p.tipo === 'text' && <textarea value={uno} onChange={(e) => onChange(e.target.value)} readOnly={soloLectura} rows={3} placeholder={soloLectura ? 'Not answered' : 'Enter text here...'} aria-label={p.texto} className={cn(control(), 'resize-none px-3 py-2')} />}
      {p.tipo === 'teeth' && <Dientes valor={lista} onChange={onChange} soloLectura={soloLectura} />}
      {opciones.length > 0 && (
        <div role="group" aria-label={p.texto} className={cn('flex flex-wrap gap-1.5', grande && p.tipo !== 'number' && (enLinea ? 'gap-2' : 'flex-col gap-2'), grande && p.tipo === 'number' && 'grid grid-cols-6 sm:grid-cols-11')}>
          {opciones.map((o) => {
            const on = p.tipo === 'multiple' ? lista.includes(o) : uno === o
            return (
              <button key={o} type="button" aria-pressed={on} disabled={soloLectura} onClick={() => elegir(o)} className={cn(CHIP_OPCION, 'max-sm:h-9 max-sm:text-[13px]', p.tipo === 'number' && 'min-w-8 px-0 tabular-nums max-sm:min-w-9', grande && p.tipo !== 'number' && (enLinea ? 'h-10 px-4 text-[14px]' : 'h-12 w-full justify-start px-4 text-[15px]'), grande && p.tipo === 'number' && (enLinea ? 'h-10 w-full' : 'h-11 w-full'), on ? SELECCIONADO : CHIP_OPCION_LIBRE, soloLectura && 'pointer-events-none')}>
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
/* Ya enviado: un resumen de pregunta y respuesta por paso, en vez del formulario bloqueado (portal.md, "Celular (17)"). */
function respuestaDe(p: Pregunta, v: string | string[] | undefined) {
  const lista = Array.isArray(v) ? v : v ? [v] : []
  if (!lista.length) return null
  if (p.tipo === 'teeth') return `${lista.length > 1 ? 'Teeth' : 'Tooth'} ${[...lista].sort((a, b) => +a - +b).join(', ')}`
  const tope = p.max ?? p.opciones?.at(-1)
  if (p.tipo === 'number' && tope != null) return `${lista[0]} of ${tope}`
  return lista.join(', ')
}

/* Cada respuesta del resumen es plegable (la pregunta y un renglón de la respuesta; abierta, la respuesta entera) y se
   edita desde ahí con el lápiz (portal.md, "Resumen editable (1)"). */
function FilaRespuesta({ p, r, falta, onEditar, edicion }: { p: Pregunta; r: string | null; falta: boolean; onEditar: () => void; edicion?: ReactNode }) {
  const [abierta, setAbierta] = useState(false)
  const id = useId()
  /* En escritorio, Edit abre la pregunta ahí mismo, sin salir del resumen (portal.md, "Escritorio en una página (1)"). */
  if (edicion) return <li className="p-3">{edicion}</li>
  return (
    <li>
      <div className="flex items-center gap-1 pr-2">
        <button type="button" aria-expanded={abierta} aria-controls={id} onClick={() => setAbierta((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-lg py-3 pl-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dash-blue">
          <span className="min-w-0 flex-1">
            <span className={cn('block text-[13px] leading-5 font-semibold text-ink', !abierta && 'line-clamp-2')}>{p.texto}</span>
            {!abierta && <span className={cn('mt-0.5 block truncate text-[12px]', falta ? 'text-dash-bad-fg' : r ? 'text-ink-muted' : 'text-ink-faint italic')}>{falta ? 'Required · not answered' : r ?? 'Not answered'}</span>}
          </span>
          <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-ink-muted transition-transform', abierta && 'rotate-180')} />
        </button>
        <Button variant="ghost" size="sm" aria-label={`Edit answer: ${p.texto}`} data-editar={p.id} onClick={onEditar} className="h-10 shrink-0 gap-1.5 px-2.5 text-dash-blue">
          <Pencil className="size-4" /><span className="max-sm:sr-only">Edit</span>
        </Button>
      </div>
      {abierta && <p id={id} className={cn('px-4 pb-3 text-[14px] leading-6 font-medium break-words whitespace-pre-line', r ? 'text-ink' : 'font-normal text-ink-faint italic', falta && 'text-dash-bad-fg')}>{r ?? (falta ? 'Required · not answered' : 'Not answered')}</p>}
    </li>
  )
}

function ResumenRespuestas({ q, resp, falta, onEditar, edicion }: { q: Cuestionario; resp: Respuestas; falta: (p: Pregunta) => boolean; onEditar: (id: string) => void; edicion?: { id: string; nodo: ReactNode } }) {
  return (
    <div className="mt-5 flex flex-col gap-5">
      {q.pasos.map((paso) => (
        <section key={paso.nombre} aria-label={paso.nombre} className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 px-1 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
            <CircleCheck className={cn('size-3.5', paso.preguntas.some(falta) ? 'text-ink-faint' : 'text-dash-ok-fg')} aria-hidden />{paso.nombre}
          </h3>
          <ul className="divide-y divide-line-soft rounded-lg border border-line">
            {paso.preguntas.map((p) => <FilaRespuesta key={p.id} p={p} r={respuestaDe(p, resp[p.id])} falta={falta(p)} onEditar={() => onEditar(p.id)} edicion={edicion?.id === p.id ? edicion.nodo : undefined} />)}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Una pregunta por pantalla con Back y Next; en escritorio (`todoJunto`) todas en una página; enviado, el resumen de
    respuestas (portal.md, "Celular (8)", "Igualar (3)" y "Escritorio en una página (1)"). */
function Formulario({ q, onSalir, todoJunto }: { q: Cuestionario; onSalir: () => void; todoJunto: boolean }) {
  const { avance, guardarPaso, guardarBorrador } = usePortal()
  const av = avance(q.id)
  const enviado = av.enviado
  const [resp, setResp] = useState<Respuestas>(av.respuestas)
  const [borrador, setBorrador] = useState<'guardando' | 'guardado' | null>(null)
  const [guardando, setGuardando] = useState(false)
  /* Al terminar, el resumen con todo lo contestado antes de enviar; enviado, se abre en el resumen y se puede editar (portal.md, "Resumen editable (1)"). */
  const [revision, setRevision] = useState(enviado)
  const [desdeResumen, setDesdeResumen] = useState(false)
  /* La respuesta de antes de tocar Edit, para que Cancel la deje como estaba. */
  const antes = useRef<Respuestas[string]>(undefined)
  const vacia = (v: Respuestas[string] | undefined) => v === undefined || v === '' || (Array.isArray(v) && !v.length)
  const falta = (p: Pregunta) => !!p.requerida && vacia(resp[p.id])
  /* Un paso está listo con lo obligatorio contestado y algo escrito (o si ya se había guardado). */
  const listo = (i: number) => i < av.pasosHechos || (!q.pasos[i].preguntas.some(falta) && q.pasos[i].preguntas.some((p) => !vacia(resp[p.id])))
  /* WCAG 3.3.7: medio segundo después de la última respuesta queda guardada, y los pasos listos del principio cuentan en la lista. */
  const tocado = useRef(false)
  useEffect(() => {
    if (!tocado.current || enviado) return
    setBorrador('guardando')
    const t = window.setTimeout(() => {
      guardarBorrador(q.id, resp)
      const hechos = q.pasos.findIndex((_, i) => !listo(i))
      const n = hechos === -1 ? q.pasos.length - 1 : hechos
      if (n > av.pasosHechos) guardarPaso(q.id, resp, n - 1, q.pasos.length)
      setBorrador('guardado')
    }, 500)
    return () => window.clearTimeout(t)
  }, [resp]) // eslint-disable-line react-hooks/exhaustive-deps
  const responder = (id: string, v: string | string[]) => { tocado.current = true; setResp((r) => ({ ...r, [id]: v })) }
  const raiz = useRef<HTMLDivElement>(null)
  const todas = q.pasos.flatMap((x) => x.preguntas)
  const contestadas = todas.filter((x) => !vacia(resp[x.id])).length
  /* Arranca en la primera sin contestar (portal.md, "Celular (8)"). */
  const [actual, setActual] = useState(() => Math.max(0, todas.findIndex((x) => vacia(resp[x.id]))))
  const [sentido, setSentido] = useState<1 | -1>(1)
  const [errorActual, setErrorActual] = useState(false)
  const [editando, setEditando] = useState<string | null>(null)
  const pregunta = todas[actual]
  const pasoActual = q.pasos.find((x) => x.preguntas.includes(pregunta))
  const ir = (n: number, conError = false) => {
    setSentido(n >= actual ? 1 : -1); setActual(n); setErrorActual(conError); setRevision(false)
    raiz.current?.scrollIntoView({ block: 'start' })
  }
  const siguiente = () => {
    if (falta(pregunta)) return setErrorActual(true)
    if (desdeResumen) return guardarEdicion()
    if (actual === todas.length - 1) return verResumen()
    ir(actual + 1)
  }
  const verResumen = () => { setRevision(true); setDesdeResumen(false); setErrorActual(false); raiz.current?.scrollIntoView({ block: 'start' }) }
  const editar = (id: string) => {
    antes.current = resp[id]
    if (todoJunto) { setEditando(id); setErrorActual(false); return }
    ir(todas.findIndex((x) => x.id === id)); setDesdeResumen(true)
  }
  /* Desde Edit el botón es Save: vuelve al resumen y, si ya estaba enviado, guarda en el momento (portal.md, "Resumen editable (2)"). */
  const guardarEdicion = () => {
    if (enviado) { guardarPaso(q.id, resp, q.pasos.length - 1, q.pasos.length); aviso.ok('Answer saved.') }
    verResumen()
  }
  const cancelarEdicion = () => { setResp((r) => ({ ...r, [pregunta.id]: antes.current ?? '' })); verResumen() }
  /* La misma edición, en el lugar (escritorio). */
  const guardarAca = (p: Pregunta) => {
    if (falta(p)) return setErrorActual(true)
    if (enviado) { guardarPaso(q.id, resp, q.pasos.length - 1, q.pasos.length); aviso.ok('Answer saved.') }
    setEditando(null)
  }
  const cancelarAca = (p: Pregunta) => { setResp((r) => ({ ...r, [p.id]: antes.current ?? '' })); setEditando(null); setErrorActual(false) }
  /* El foco entra a la pregunta al editar y vuelve a su Edit al cerrar. */
  const ultima = useRef<string | null>(null)
  useEffect(() => {
    const id = editando ?? ultima.current
    ultima.current = editando
    if (!id) return
    raiz.current?.querySelector<HTMLElement>(editando ? `[data-edicion="${id}"] :is(button, textarea)` : `[data-editar="${id}"]`)?.focus()
  }, [editando])
  const pEditada = todas.find((x) => x.id === editando)
  const edicion = pEditada && {
    id: pEditada.id,
    nodo: (
      <div data-edicion={pEditada.id} className="flex flex-col gap-3">
        <PreguntaCampo p={pEditada} valor={resp[pEditada.id]} grande enLinea onChange={(v) => { responder(pEditada.id, v); setErrorActual(false) }} error={errorActual && falta(pEditada)} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => cancelarAca(pEditada)}><X /> Cancel</Button>
          <Button onClick={() => guardarAca(pEditada)}><Check /> Save</Button>
        </div>
      </div>
    ),
  }
  /* Escritorio: lo que falta se marca en rojo y se baja a la primera. */
  const [marcar, setMarcar] = useState(false)

  const enviar = () => {
    const conFalta = q.pasos.filter((p) => p.preguntas.some(falta)).map((p) => p.nombre)
    if (conFalta.length && todoJunto) {
      setMarcar(true)
      raiz.current?.querySelector(`[data-pregunta="${todas.find(falta)!.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    if (conFalta.length) { ir(todas.findIndex(falta), true); setDesdeResumen(true); return }
    setGuardando(true)
    window.setTimeout(() => {
      guardarPaso(q.id, resp, q.pasos.length - 1, q.pasos.length)
      setGuardando(false)
      if (todoJunto) verResumen()
      aviso.ok(enviado ? `${q.nombre} updated.` : `${q.nombre} submitted. Thank you!`)
    }, 350)
  }

  return (
    <div ref={raiz} className="flex min-h-[460px] scroll-mt-3 flex-col">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-line-soft pb-5">
        <div className="w-full min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-[17px] leading-6 font-bold text-ink">{q.nombre}</h2>
            {/* Cerrar desde cualquier pregunta; Back sólo va a la anterior (portal.md, "Celular (10)"). */}
            <Button variant="ghost" size="sm" aria-label={`Close ${q.nombre}`} onClick={onSalir} className="-mt-2 -mr-2 size-10 shrink-0 px-0"><X className="size-5" /></Button>
          </div>
          <p className="mt-1 text-[13px] text-ink-muted">{q.descripcion}</p>
        </div>
        {enviado ? <Pill tone="success">Completed</Pill> : revision ? <Pill tone="info">Review your answers</Pill> : borrador && (
          <span role="status" className="flex items-center gap-1 text-[11px] text-ink-muted">
            {borrador === 'guardando' ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5 text-dash-ok-fg" />}
            {borrador === 'guardando' ? 'Saving…' : 'Draft saved'}
          </span>
        )}
      </div>
      {!revision && todoJunto ? (
        <div className="mt-6 flex flex-col gap-8">
          {q.pasos.map((paso) => (
            <section key={paso.nombre} aria-label={paso.nombre} className="flex flex-col gap-3">
              <h3 className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">
                <CircleCheck className={cn('size-3.5', paso.preguntas.some(falta) || paso.preguntas.every((x) => vacia(resp[x.id])) ? 'text-ink-faint' : 'text-dash-ok-fg')} aria-hidden />{paso.nombre}
              </h3>
              {paso.preguntas.map((p) => (
                <div key={p.id} data-pregunta={p.id} className="scroll-mt-6">
                  <PreguntaCampo p={p} valor={resp[p.id]} grande enLinea onChange={(v) => responder(p.id, v)} error={marcar && falta(p)} />
                </div>
              ))}
            </section>
          ))}
        </div>
      ) : !revision ? (
        <div className="mt-5 flex flex-1 flex-col gap-3 overflow-x-clip">
          <p className="text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{pasoActual?.nombre}</p>
          <div key={pregunta.id} data-pregunta={pregunta.id} className={sentido === 1 ? 'motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]' : 'motion-safe:animate-[paso-vuelve_var(--duracion-lenta)_var(--ease-fluido)]'}>
            <PreguntaCampo p={pregunta} valor={resp[pregunta.id]} grande onChange={(v) => { responder(pregunta.id, v); setErrorActual(false) }} error={errorActual && falta(pregunta)} />
          </div>
        </div>
      ) : <ResumenRespuestas q={q} resp={resp} falta={falta} onEditar={editar} edicion={edicion || undefined} />}
      {/* Mientras se contesta, el pie queda fijo abajo (en el celular, arriba de la barra), con cuánto falta (portal.md, "Celular (4)"). */}
      <div className={cn('mt-10 flex flex-wrap items-center justify-end gap-3 border-t border-line-soft pt-5 [&>button]:flex-1 sm:[&>button]:flex-none', (!revision || !enviado) && 'sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-6 bg-surface px-6 pt-3 pb-3 shadow-[0_-8px_12px_-10px_rgb(0_0_0/0.25)] lg:bottom-0')}>
        {!revision && todoJunto ? (
          <>
            <div className="flex w-full items-center gap-3">
              <span className="min-w-0 flex-1"><BarraAvance valor={Math.round((contestadas / todas.length) * 100)} label={`${q.nombre} progress`} /></span>
              <span className="shrink-0 text-[12px] text-ink-muted tabular-nums">{contestadas} of {todas.length} answered</span>
            </div>
            <Button variant="secondary" className="h-11" onClick={onSalir}><X /> Close</Button>
            <Button className="h-11" loading={guardando} onClick={enviar}><Check /> Submit</Button>
          </>
        ) : !revision ? (
          <>
            <div className="flex w-full items-center gap-3">
              <span className="min-w-0 flex-1"><BarraAvance valor={Math.round(((actual + 1) / todas.length) * 100)} label={`${q.nombre} progress`} /></span>
              <span className="shrink-0 text-[12px] text-ink-muted tabular-nums">Question {actual + 1} of {todas.length} · {contestadas} answered</span>
            </div>
            {desdeResumen ? <Button variant="secondary" className="h-11" onClick={cancelarEdicion}><X /> Cancel</Button> : actual === 0
              ? <Button variant="secondary" className="h-11" onClick={onSalir}><X /> Close</Button>
              : <Button variant="secondary" className="h-11" onClick={() => ir(actual - 1)}><ArrowLeft /> Back</Button>}
            {desdeResumen ? <Button className="h-11" onClick={siguiente}><Check /> Save</Button>
              : actual === todas.length - 1 ? <Button className="h-11" onClick={siguiente}><ListChecks /> Review answers</Button>
              : <Button className="h-11" onClick={siguiente}>Next <ArrowRight /></Button>}
          </>
        ) : enviado ? (
          <Button variant="secondary" className="h-11" onClick={onSalir}><X /> Close</Button>
        ) : (
          <>
            <Button variant="secondary" className="h-11" onClick={() => ir(todas.length - 1)}><ArrowLeft /> Back</Button>
            <Button className="h-11" loading={guardando} onClick={enviar}><Check /> Submit</Button>
          </>
        )}
      </div>
    </div>
  )
}

type Estado = 'Pending' | 'In Progress' | 'Completed'
const TONO: Record<Estado, PillTone> = { Pending: 'warning', 'In Progress': 'info', Completed: 'success' }

/** Una fila de la lista: estado en círculo, nombre con su pill, pasos hechos y la barra de avance. */
function FilaCuestionario({ q, activo, onElegir }: { q: Cuestionario; activo?: boolean; onElegir: () => void }) {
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
  const { cuestionarios, avance } = usePortal()
  const [params, setParams] = useSearchParams()
  const elegido = cuestionarios.find((q) => q.id === params.get('q'))
  const elegir = (id: string | null) => setParams(id ? { q: id } : {})
  /* Salir del cuestionario vuelve a donde estaba (el Overview si entró desde ahí), no a otra pregunta (portal.md, "Celular (10)"). */
  const volver = useVolver('/questionnaires')
  /* Escritorio: la lista a la izquierda y el cuestionario a la derecha, en la misma página (portal.md, "Escritorio en una página (1)"). */
  const escritorio = useMedia('(min-width: 1024px)')
  const salir = escritorio ? () => elegir(null) : volver
  useEffect(() => { if (elegido) window.scrollTo({ top: 0 }) }, [elegido])

  const lista = useRef<HTMLDivElement>(null)
  const hover = useHoverFluido(lista, '[data-fluido]')
  const grupo = (nombre: Cuestionario['grupo'], vacio: string) => {
    const items = cuestionarios.filter((q) => q.grupo === nombre)
    return (
      <section className="flex flex-col gap-1.5">
        <h2 className="px-3 text-[11px] font-semibold tracking-wide text-ink-muted uppercase">{nombre}</h2>
        {items.length === 0 ? <p className="px-3 py-3 text-[12px] text-ink-faint">{vacio}</p>
          : <ul className="flex flex-col gap-1">{items.map((q) => <FilaCuestionario key={q.id} q={q} activo={escritorio && elegido?.id === q.id} onElegir={() => elegir(q.id)} />)}</ul>}
      </section>
    )
  }

  const faltan = cuestionarios.filter((q) => !avance(q.id).enviado)
  /* La lista y el cuestionario son pantallas separadas, en todos los anchos (portal.md, "Igualar (3)"). */
  const listaCard = (
    <Card className="p-3">
      <div ref={lista} {...hover.handlers} className="relative flex flex-col gap-5 py-2">
        <Deslizador estado={hover.estado} className="rounded-lg bg-surface-muted" />
        {grupo('Encounter', 'Nothing to answer for your next visit.')}
        {grupo('Patient History', 'Your health history is up to date.')}
      </div>
    </Card>
  )
  const resumen = (
    <Resumen titulo="To complete" n={faltan.length} texto={['questionnaire to complete', 'questionnaires to complete']} listo="Nothing to complete right now."
      icon={ClipboardList} accion={faltan[0] && { label: avance(faltan[0].id).pasosHechos > 0 ? 'Continue' : 'Start', to: `/questionnaires?q=${faltan[0].id}` }} />
  )
  if (escritorio) return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <SectionHeader title="Questionnaire" />
      {resumen}
      <div className="grid grid-cols-[300px_minmax(0,1fr)] items-start gap-5">
        <div className="sticky top-4">{listaCard}</div>
        <Card className="p-6">
          {elegido ? <Formulario key={elegido.id} q={elegido} onSalir={salir} todoJunto />
            : <EmptyState icon={ClipboardList} title="No questionnaire selected" detail="Choose a questionnaire on the left to answer it or review what you sent." className="min-h-[420px]" />}
        </Card>
      </div>
    </div>
  )
  if (elegido) return <div className={COLUMNA}><Card className="p-6"><Formulario key={elegido.id} q={elegido} onSalir={salir} todoJunto={false} /></Card></div>
  return (
    <div className={cn(COLUMNA, 'flex flex-col gap-5')}>
      <SectionHeader title="Questionnaire" />
      {resumen}
      {/* Una sola card con los dos grupos y el resalte que se desliza entre filas (lib/movimiento), como los menús de la app. */}
      {listaCard}
    </div>
  )
}
