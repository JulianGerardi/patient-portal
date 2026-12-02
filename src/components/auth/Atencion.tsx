import { useEffect, useState, type CSSProperties } from 'react'
import { GalleryVerticalEnd } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { NOTIFICACIONES, haceCuanto } from '@/data/notificaciones'

/* La ilustración del login: el mensaje que rota y, justo debajo, los avisos del portal saliendo del medio.
   Ver design-reference/portal.md, "Login". */

function useMovimiento() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setOk(!m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return ok
}

const MENSAJES = [
  { lead: 'Your visits,', acento: 'one tap away.', nota: 'Confirm or cancel your appointments without calling the office.' },
  { lead: 'Sign your documents', acento: 'from home.', nota: 'Consents and forms, ready to read and sign online.' },
  { lead: 'Your treatment plan,', acento: 'clearly explained.', nota: 'Compare every option and its cost, and decide when you are ready.' },
]
const RITMO = 4400

/** El mensaje, como el PITCH del login de red-clone: alto fijo para que no salte al cambiar. */
function Mensaje({ anima }: { anima: boolean }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (!anima) return
    const id = window.setTimeout(() => setI((s) => (s + 1) % MENSAJES.length), RITMO)
    return () => window.clearTimeout(id)
  }, [anima, i])
  return (
    <div className="relative h-[128px] w-full max-w-[420px] shrink-0 text-center">
      {MENSAJES.map((p, j) => (
        <div key={p.lead} className={cn('absolute inset-0 transition-[opacity,transform] duration-300 ease-out', j === i ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
          <p className="text-[32px] leading-[1.15] font-bold text-ink">{p.lead}<br /><span className="text-dash-blue">{p.acento}</span></p>
          <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">{p.nota}</p>
        </div>
      ))}
    </div>
  )
}

/* Los avisos de la campana (data/notificaciones) en corto, y dónde cae cada uno alrededor del centro. */
const CORTO: Record<string, [string, string]> = {
  n1: ['Document to sign', 'Medical History Update'], n2: ['Appointment proposed', 'Implant consultation · Dec 9'],
  n3: ['New questionnaire', 'Chief Complaint'], n4: ['Treatment plan ready', 'Implant restoration · 2 options'],
  n6: ['Referral sent', 'Dr. Paul Navarro, oral surgeon'], n7: ['Appointment confirmed', 'Routine cleaning · Jan 14'],
}
const LUGARES: [string, number, number][] = [['n1', -172, -122], ['n2', 172, -122], ['n3', -194, 0], ['n4', 194, 0], ['n6', -172, 122], ['n7', 172, 122]]
const AVISOS = LUGARES.map(([id, x, y]) => {
  const n = NOTIFICACIONES.find((m) => m.id === id)!
  return { id, icon: n.icon, hace: n.hace, titulo: CORTO[id][0], detalle: CORTO[id][1], x, y }
})
const CICLO = 9600

const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  .at-sale { animation: at-sale ${CICLO}ms var(--d) infinite both }
  .at-pulso { animation: at-pulso 2.4s ease-out infinite }
}
@keyframes at-sale {
  0% { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; animation-timing-function: cubic-bezier(.2,1.25,.4,1) }
  9%, 82% { transform: none; opacity: 1; animation-timing-function: cubic-bezier(.5,0,.75,0) }
  92%, 100% { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0 }
}
@keyframes at-pulso { from { transform: scale(1); opacity: .45 } to { transform: scale(2.6); opacity: 0 } }
`

/** Un aviso con el ícono, el título y la bajada de la fila de la campana. */
function Tarjeta({ n }: { n: (typeof AVISOS)[number] }) {
  return (
    <div className="flex w-[272px] items-center gap-3 rounded-xl bg-surface px-3.5 py-3 shadow-[0_12px_32px_rgb(29_86_188/0.14)] ring-1 ring-line-soft">
      <span className={cn(CAJA_ICONO, 'size-9')}><n.icon className="size-4" /></span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="truncate text-[13px] leading-5 font-semibold text-ink">{n.titulo}</span>
          <span className="ml-auto shrink-0 text-[11px] text-ink-faint">{haceCuanto(n.hace)}</span>
        </span>
        <span className="block truncate text-[12px] leading-snug text-ink-muted">{n.detalle}</span>
      </span>
    </div>
  )
}

export function Atencion() {
  const anima = useMovimiento()
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-10 py-12">
      <style>{ESTILOS}</style>
      <Mensaje anima={anima} />
      <div aria-hidden className="relative mt-2 h-[240px] w-full shrink-0 xl:h-[296px] min-[1400px]:h-[310px] min-[1600px]:h-[360px]">
        <div className="absolute top-0 left-1/2 h-[360px] w-[680px] origin-top -translate-x-1/2 scale-[0.66] xl:scale-[0.82] min-[1400px]:scale-[0.86] min-[1600px]:scale-100">
          <span className="absolute top-1/2 left-1/2 z-10 size-14 -translate-1/2">
            <span className="at-pulso absolute inset-0 rounded-2xl bg-dash-blue/30" />
            <span className="relative flex size-full items-center justify-center rounded-2xl bg-dash-blue text-white shadow-[0_12px_28px_rgb(29_86_188/0.32)]">
              <GalleryVerticalEnd className="size-6" />
            </span>
          </span>
          {AVISOS.map((n, i) => (
            <div key={n.id} className="absolute -translate-1/2" style={{ left: `calc(50% + ${n.x}px)`, top: `calc(50% + ${n.y}px)` }}>
              <div className="at-sale" style={{ '--dx': `${-n.x}px`, '--dy': `${-n.y}px`, '--d': `${i * 450}ms` } as CSSProperties}><Tarjeta n={n} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
