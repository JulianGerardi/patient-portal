import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleCheck, Play, X } from 'lucide-react'
import { Deslizador, useHoverFluido } from '@/lib/movimiento'
import { cn } from '@/lib/utils'
import { CHIP_OPCION, CHIP_OPCION_LIBRE, SELECCIONADO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import { RadioMark } from '@/components/ui/radio-mark'
import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState } from '@/components/ui/empty-state'
import { aviso } from '@/components/ui/toaster'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Card, SectionHeader } from '@/components/portal/piezas'
import { usePortal, type Respuestas } from '@/data/store'
import { type Cuestionario, type Pregunta } from '@/data/portal'

const DIENTES = [
  'Upper Right Third Molar', 'Upper Right Second Molar', 'Upper Right First Molar', 'Upper Right Second Premolar', 'Upper Right First Premolar',
  'Upper Right Canine', 'Upper Right Lateral Incisor', 'Upper Right Central Incisor', 'Upper Left Central Incisor', 'Upper Left Lateral Incisor',
  'Upper Left Canine', 'Upper Left First Premolar', 'Upper Left Second Premolar', 'Upper Left First Molar', 'Upper Left Second Molar',
  'Upper Left Third Molar', 'Lower Left Third Molar', 'Lower Left Second Molar', 'Lower Left First Molar', 'Lower Left Second Premolar',
  'Lower Left First Premolar', 'Lower Left Canine', 'Lower Left Lateral Incisor', 'Lower Left Central Incisor', 'Lower Right Central Incisor',
  'Lower Right Lateral Incisor', 'Lower Right Canine', 'Lower Right First Premolar', 'Lower Right Second Premolar', 'Lower Right First Molar',
  'Lower Right Second Molar', 'Lower Right Third Molar',
]
const SUPERIOR = Array.from({ length: 16 }, (_, i) => i + 1)
const INFERIOR = Array.from({ length: 16 }, (_, i) => 32 - i)

const OPCION = 'flex w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue'
const opcionClase = (on: boolean) => cn(OPCION, on ? cn('border-dash-blue', TARJETA_SELECCIONADA, 'shadow-none') : 'border-line bg-surface hover:bg-surface-muted')

/** Un diente por botón, en dos arcadas como el "Teeth Diagram" del original (numeración universal 1–32). */
function Dientes({ valor, onChange }: { valor: string[]; onChange: (v: string[]) => void }) {
  const alternar = (n: number) => onChange(valor.includes(String(n)) ? valor.filter((x) => x !== String(n)) : [...valor, String(n)])
  const fila = (nums: number[], rotulo: string) => (
    <div>
      <p className="mb-1.5 text-[11px] font-semibold text-ink-muted">{rotulo}</p>
      <div className="grid grid-cols-8 gap-1 sm:grid-cols-16">
        {nums.map((n) => {
          const on = valor.includes(String(n))
          return (
            <button key={n} type="button" aria-pressed={on} aria-label={`${n} - ${DIENTES[n - 1]}`} title={DIENTES[n - 1]} onClick={() => alternar(n)}
              className={cn('h-9 rounded-md border text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue', on ? SELECCIONADO : 'border-line bg-surface text-ink hover:bg-surface-muted')}>
              {n}
            </button>
          )
        })}
      </div>
    </div>
  )
  return (
    <div className="flex flex-col gap-3">
      {fila(SUPERIOR, 'Upper teeth · Maxillary')}
      {fila(INFERIOR, 'Lower teeth · Mandibular')}
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {valor.length === 0 ? <span className="text-[11px] text-ink-faint">No teeth selected</span> : (
          <>
            {[...valor].sort((a, b) => +a - +b).map((n) => <Pill key={n} tone="info" size="sm">#{n} {DIENTES[+n - 1]}</Pill>)}
            <Button variant="link" size="sm" onClick={() => onChange([])}>Clear</Button>
          </>
        )}
      </div>
    </div>
  )
}

function PreguntaCampo({ p, valor, onChange, error }: { p: Pregunta; valor: string | string[] | undefined; onChange: (v: string | string[]) => void; error: boolean }) {
  const lista = Array.isArray(valor) ? valor : []
  const uno = typeof valor === 'string' ? valor : ''
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-[13px] font-semibold text-ink">
        {p.texto}{p.requerida && <span className="text-required">*</span>}
      </legend>
      {p.ayuda && <p className="-mt-1.5 text-[11px] text-ink-muted">{p.ayuda}</p>}
      {p.tipo === 'yesno' && (
        <div role="radiogroup" className="grid max-w-xs grid-cols-2 gap-2">
          {['Yes', 'No'].map((o) => (
            <button key={o} type="button" role="radio" aria-checked={uno === o} onClick={() => onChange(o)} className={opcionClase(uno === o)}>
              <RadioMark on={uno === o} /> {o}
            </button>
          ))}
        </div>
      )}
      {p.tipo === 'single' && (
        <div role="radiogroup" className="grid gap-2 sm:grid-cols-2">
          {p.opciones!.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={uno === o} onClick={() => onChange(o)} className={opcionClase(uno === o)}>
              <RadioMark on={uno === o} /> {o}
            </button>
          ))}
        </div>
      )}
      {p.tipo === 'multiple' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {p.opciones!.map((o) => {
            const on = lista.includes(o)
            const cambiar = () => onChange(on ? lista.filter((x) => x !== o) : [...lista, o])
            return (
              <div key={o} onClick={cambiar} className={cn(opcionClase(on), 'cursor-pointer')}>
                <Checkbox on={on} onChange={cambiar} label={o} /> {o}
              </div>
            )
          })}
        </div>
      )}
      {p.tipo === 'number' && (
        <div role="radiogroup" className="flex flex-wrap gap-1.5">
          {Array.from({ length: (p.max ?? 10) - (p.min ?? 0) + 1 }, (_, i) => String((p.min ?? 0) + i)).map((n) => (
            <button key={n} type="button" role="radio" aria-checked={uno === n} onClick={() => onChange(n)} className={cn(CHIP_OPCION, 'h-9 w-10 text-[13px]', uno === n ? SELECCIONADO : CHIP_OPCION_LIBRE)}>
              {n}
            </button>
          ))}
        </div>
      )}
      {p.tipo === 'text' && (
        <textarea value={uno} onChange={(e) => onChange(e.target.value)} rows={4} placeholder="Type your answer" className="rounded-md border border-line bg-surface px-3 py-2 text-[13px] focus:border-dash-blue focus:outline-none" />
      )}
      {p.tipo === 'teeth' && <Dientes valor={lista} onChange={onChange} />}
      {error && <p role="alert" className="text-[11px] text-dash-bad-fg">This question is required.</p>}
    </fieldset>
  )
}

function Formulario({ q, onSalir }: { q: Cuestionario; onSalir: () => void }) {
  const { avance, guardarPaso } = usePortal()
  const av = avance(q.id)
  const [paso, setPaso] = useState(Math.min(av.pasosHechos, q.pasos.length - 1))
  const [resp, setResp] = useState<Respuestas>(av.respuestas)
  const [intento, setIntento] = useState(false)
  const [guardando, setGuardando] = useState(false)
  const preguntas = q.pasos[paso].preguntas
  const falta = (p: Pregunta) => p.requerida && (resp[p.id] === undefined || resp[p.id] === '' || (Array.isArray(resp[p.id]) && !resp[p.id].length))
  const ultimo = paso === q.pasos.length - 1

  if (av.enviado) return (
    <EmptyState icon={CircleCheck} title="Thanks, it's submitted" accion={{ label: 'Back to the list', onClick: onSalir }} className="py-16" />
  )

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
    <div className="flex min-h-[460px] flex-col">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-line-soft pb-5">
        <div className="min-w-0">
          <h2 className="text-[17px] leading-6 font-bold text-ink">{q.nombre}</h2>
          <p className="mt-1 text-[13px] text-ink-muted">{q.descripcion}</p>
        </div>
        {/* Sin stepper (Julián, 2026-12-02): sólo dónde está parado. */}
        {q.pasos.length > 1 && <span className="rounded-full bg-surface-muted px-3 py-1 text-[12px] leading-5 text-ink-muted">Step {paso + 1} of {q.pasos.length} · <span className="font-semibold text-ink">{q.pasos[paso].nombre}</span></span>}
      </div>
      <div key={paso} className="mt-6 flex max-w-2xl flex-1 flex-col gap-8 motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]">
        {preguntas.map((p) => <PreguntaCampo key={p.id} p={p} valor={resp[p.id]} onChange={(v) => setResp((r) => ({ ...r, [p.id]: v }))} error={intento && !!falta(p)} />)}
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
          <span className="mt-2 block h-[3px] w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={`${q.nombre} progress`} aria-valuenow={Math.round((hechos / q.pasos.length) * 100)} aria-valuemin={0} aria-valuemax={100}>
            <span className={cn('block h-full rounded-full', estado === 'Completed' ? 'bg-dash-ok-fg' : 'bg-dash-blue')} style={{ width: `${(hechos / q.pasos.length) * 100}%` }} />
          </span>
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
  useEffect(() => { if (elegido) window.scrollTo({ top: 0 }) }, [elegido])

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
      <div className="flex flex-col gap-2">
        <Breadcrumb items={[{ label: 'Overview', to: '/' }, { label: 'Questionnaire' }]} />
        <SectionHeader title="Questionnaire" />
        <p className="-mt-1 text-[13px] text-ink-muted">Complete encounter questionnaires for the active session, and keep profile questionnaires updated over time.</p>
      </div>
      <div className="grid gap-5 xl:grid-cols-[288px_minmax(0,1fr)]">
        {/* Una sola card con los dos grupos y el resalte que se desliza entre filas (lib/movimiento), como los menús de la app. */}
        <Card className={cn('self-start p-3', elegido && 'max-xl:hidden')}>
          <div ref={lista} {...hover.handlers} className="relative flex flex-col gap-5 py-2">
            <Deslizador estado={hover.estado} className="rounded-lg bg-surface-muted" />
            {grupo('Encounter', 'Nothing to answer for your next visit.')}
            {grupo('Patient History', 'Your health history is up to date.')}
          </div>
        </Card>
        <Card className={cn('p-6', !elegido && 'max-xl:hidden')}>
          {elegido ? <Formulario key={elegido.id} q={elegido} onSalir={() => elegir(null)} /> : (
            <EmptyState title="No Questionnaire Selected" detail="Select a questionnaire from the left panel to complete encounter-specific questions or edit the patient profile forms." className="h-full min-h-[420px]" />
          )}
        </Card>
      </div>
    </div>
  )
}
