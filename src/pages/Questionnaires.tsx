import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, CircleCheck, Play, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CHIP_OPCION, CHIP_OPCION_LIBRE, SELECCIONADO, TARJETA_SELECCIONADA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { RadioMark } from '@/components/ui/radio-mark'
import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState } from '@/components/ui/empty-state'
import { StepIndicator } from '@/components/ui/step-indicator'
import { aviso } from '@/components/ui/toaster'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { Card, InnerCard, SectionHeader } from '@/components/portal/piezas'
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
    <div className="flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-bold text-ink">{q.nombre}</h2>
          <p className="mt-0.5 text-[13px] text-ink-muted">{q.descripcion}</p>
        </div>
      </div>
      {q.pasos.length > 1 && <StepIndicator total={q.pasos.length} current={paso + 1} labels={q.pasos.map((s) => s.nombre)} className="mt-6" />}
      <div key={paso} className="mt-6 flex flex-col gap-7 motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]">
        {preguntas.map((p) => <PreguntaCampo key={p.id} p={p} valor={resp[p.id]} onChange={(v) => setResp((r) => ({ ...r, [p.id]: v }))} error={intento && !!falta(p)} />)}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-line-soft pt-4 [&>button]:flex-1 sm:[&>button]:flex-none">
        {paso === 0 ? <Button variant="secondary" onClick={onSalir}><X /> Close</Button> : <Button variant="secondary" onClick={() => setPaso((p) => p - 1)}><ArrowLeft /> Return</Button>}
        <Button loading={guardando} onClick={guardar}><Check /> {ultimo ? 'Submit' : 'Save Step'}</Button>
      </div>
    </div>
  )
}

/** La tarjeta del frame de Figma: play en círculo azul, nombre, pasos completados y la lista de pasos con su check. */
function TarjetaCuestionario({ q, activo, onElegir }: { q: Cuestionario; activo: boolean; onElegir: () => void }) {
  const { avance } = usePortal()
  const av = avance(q.id)
  return (
    <button type="button" onClick={onElegir} aria-current={activo || undefined} className="rounded-lg text-left focus-visible:outline-2 focus-visible:outline-dash-blue">
      <InnerCard className={cn('flex flex-col gap-2.5 p-3 transition-colors hover:bg-surface-muted', activo && TARJETA_SELECCIONADA)}>
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-dash-blue text-white">
            {av.enviado ? <Check className="size-3.5" strokeWidth={3} /> : <Play className="size-3 translate-x-px fill-current" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold text-ink">{q.nombre}</span>
            <span className="block text-[11px] text-ink-muted">{av.enviado ? q.pasos.length : av.pasosHechos}/{q.pasos.length} steps completed</span>
          </span>
        </div>
        <ul className="flex flex-col gap-1.5 border-t border-line-soft pt-2.5">
          {q.pasos.map((paso, i) => {
            const hecho = av.enviado || i < av.pasosHechos
            return (
              <li key={paso.nombre} className={cn('flex items-center gap-2 text-[11px]', hecho ? 'text-dash-ok-fg' : 'text-ink-muted')}>
                {hecho ? <Check className="size-3 shrink-0 text-ink" strokeWidth={2.5} /> : <span aria-hidden className="mx-[3px] size-1.5 shrink-0 rounded-full bg-line" />}
                <span className="truncate">{paso.nombre}</span>
              </li>
            )
          })}
        </ul>
      </InnerCard>
    </button>
  )
}

export default function Questionnaires() {
  const { cuestionarios } = usePortal()
  const [params, setParams] = useSearchParams()
  const elegido = cuestionarios.find((q) => q.id === params.get('q'))
  const elegir = (id: string | null) => setParams(id ? { q: id } : {})
  useEffect(() => { if (elegido) window.scrollTo({ top: 0 }) }, [elegido])

  const grupo = (nombre: Cuestionario['grupo'], vacio: string) => {
    const lista = cuestionarios.filter((q) => q.grupo === nombre)
    return (
      <Card className="flex flex-col gap-3 p-4">
        <h2 className="text-[13px] font-bold text-ink">{nombre}</h2>
        {lista.length === 0 ? <p className="py-3 text-center text-[11px] text-ink-faint">{vacio}</p>
          : lista.map((q) => <TarjetaCuestionario key={q.id} q={q} activo={elegido?.id === q.id} onElegir={() => elegir(q.id)} />)}
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Breadcrumb items={[{ label: 'Overview', to: '/' }, { label: 'Questionnaire' }]} />
        <SectionHeader title="Questionnaire" />
        <p className="-mt-1 text-[13px] text-ink-muted">Complete encounter questionnaires for the active session, and keep profile questionnaires updated over time.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[288px_minmax(0,1fr)]">
        <div className={cn('flex flex-col gap-5', elegido && 'max-lg:hidden')}>
          {grupo('Encounter', 'Nothing to answer for your next visit.')}
          {grupo('Patient History', 'Your health history is up to date.')}
        </div>
        <Card className={cn('p-5 sm:p-6', !elegido && 'max-lg:hidden')}>
          {elegido ? <Formulario key={elegido.id} q={elegido} onSalir={() => elegir(null)} /> : (
            <EmptyState title="No Questionnaire Selected" detail="Select a questionnaire from the left panel to complete encounter-specific questions or edit the patient profile forms." className="h-full min-h-[420px]" />
          )}
        </Card>
      </div>
    </div>
  )
}
