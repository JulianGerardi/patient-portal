import { useEffect, useState, type CSSProperties } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { Globo } from '@/components/ui/globo'
import { NOTIFICACIONES, haceCuanto } from '@/data/notificaciones'
import { MarcaConfidentally } from '@/components/portal/MarcaConfidentally'
import { useAjustes } from '@/lib/accesibilidad'

/* La ilustración del login (Julián, 2026-12-02): en el medio, el perfil con la C de Confidentally; los avisos entran de arriba y de
   abajo y se guardan en él; cuando llegan todos, el perfil queda en verde con el tick. Ver design-reference/portal.md, "Login". */

function useMovimiento() {
  const { quieto } = useAjustes()
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setOk(!m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return ok && !quieto
}

const MENSAJES = {
  llegando: { lead: 'Your care,', acento: 'all in one place.', nota: 'Appointments, documents and plans land in your profile.' },
  listo: { lead: 'Your visits,', acento: 'one tap away.', nota: 'Confirm or cancel your appointments without calling the office.' },
}

/** El mensaje, como el PITCH del login de red-clone: alto fijo para que no salte al cambiar. */
function Mensaje({ listo }: { listo: boolean }) {
  return (
    <div className="relative h-[128px] w-full max-w-[420px] shrink-0 text-center">
      {Object.entries(MENSAJES).map(([k, p]) => (
        <div key={k} className={cn('absolute inset-0 transition-[opacity,transform] duration-300 ease-out', (k === 'listo') === listo ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
          <p className="text-[32px] leading-[1.15] font-bold text-ink">{p.lead}<br /><span className="text-dash-blue">{p.acento}</span></p>
          <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">{p.nota}</p>
        </div>
      ))}
    </div>
  )
}

/* Los avisos de la campana (data/notificaciones) en corto. Entran por cuatro lugares, arriba y abajo, alternando. */
const CORTO: Record<string, [string, string]> = {
  n1: ['Document to sign', 'Medical History Update'], n2: ['Appointment proposed', 'Implant consultation · Dec 9'],
  n3: ['New questionnaire', 'Chief Complaint'], n4: ['Treatment plan ready', 'Implant restoration · 2 options'],
  n6: ['Referral sent', 'Dr. Paul Navarro, oral surgeon'], n7: ['Appointment confirmed', 'Routine cleaning · Jan 14'],
}
const LUGARES: [number, number][] = [[-150, -140], [150, 140], [150, -140], [-150, 140]]
const AVISOS = Object.keys(CORTO).map((id, i) => {
  const n = NOTIFICACIONES.find((m) => m.id === id)!
  const [x, y] = LUGARES[i % LUGARES.length]
  return { id, icon: n.icon, hace: n.hace, titulo: CORTO[id][0], detalle: CORTO[id][1], x, y }
})
const VIAJE = 2200, PASO = 600, PAUSA = 3400

const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  .at-entra { animation: at-entra ${VIAJE}ms both }
  .at-pulso { animation: at-pulso 2.4s ease-out infinite }
  .at-traga { animation: at-traga 360ms cubic-bezier(.2,1.4,.4,1) }
}
@keyframes at-entra {
  0% { transform: translateY(var(--desde)); opacity: 0; animation-timing-function: cubic-bezier(.2,1,.4,1) }
  18%, 58% { transform: none; opacity: 1; animation-timing-function: cubic-bezier(.55,0,.8,.3) }
  92% { opacity: .6 }
  100% { transform: translate(var(--dx), var(--dy)) scale(.12); opacity: 0 }
}
@keyframes at-pulso { from { transform: scale(1); opacity: .45 } to { transform: scale(2.2); opacity: 0 } }
@keyframes at-traga { 40% { transform: scale(1.1) } }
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

/** La vuelta: los avisos salen de a uno cada PASO; cada uno que llega suma al perfil y, con todos, queda listo. */
function useVuelta(anima: boolean) {
  const [vuelta, setVuelta] = useState(0)
  const [llegaron, setLlegaron] = useState(0)
  useEffect(() => {
    if (!anima) return
    setLlegaron(0)
    const ts = AVISOS.map((_, i) => window.setTimeout(() => setLlegaron(i + 1), i * PASO + VIAJE))
    ts.push(window.setTimeout(() => setVuelta((v) => v + 1), (AVISOS.length - 1) * PASO + VIAJE + PAUSA))
    return () => ts.forEach(clearTimeout)
  }, [anima, vuelta])
  return { vuelta, llegaron: anima ? llegaron : AVISOS.length }
}

/** El perfil del paciente: suma lo que le llega con el globo de la campana y, completo, pasa a verde con el tick. */
function Perfil({ llegaron }: { llegaron: number }) {
  const listo = llegaron === AVISOS.length
  return (
    <span className="absolute top-1/2 left-1/2 z-10 size-36 -translate-1/2">
      <span key={String(listo)} className={cn('at-pulso absolute inset-0 rounded-full', listo ? 'bg-dash-ok-fg/30' : 'bg-dash-blue/25')} />
      <span key={llegaron} className={cn('relative flex size-full items-center justify-center rounded-full text-white ring-4 ring-surface transition-colors duration-500',
        listo ? 'bg-dash-ok-fg shadow-[0_12px_28px_rgb(26_128_77/0.32)]' : 'bg-surface shadow-[0_12px_28px_rgb(29_86_188/0.32)]', llegaron > 0 && 'at-traga')}>
        {listo ? <Check className="size-16" strokeWidth={2.5} /> : <MarcaConfidentally className="size-28" />}
      </span>
      {!listo && <span className="absolute top-1 right-1"><Globo n={llegaron} texto={['notification', 'notifications']} aviso sinTooltip className="h-8 min-w-8 px-2 text-[16px] ring-[3px] ring-surface" /></span>}
    </span>
  )
}

export function Atencion() {
  const anima = useMovimiento()
  const { vuelta, llegaron } = useVuelta(anima)
  return (
    <div className="relative flex h-full flex-col items-center justify-center px-10 py-12">
      <style>{ESTILOS}</style>
      <Mensaje listo={llegaron === AVISOS.length} />
      <div aria-hidden className="relative mt-5 h-[240px] w-full shrink-0 xl:h-[296px] min-[1400px]:h-[310px] min-[1600px]:h-[360px]">
        <div className="absolute top-0 left-1/2 h-[360px] w-[680px] origin-top -translate-x-1/2 scale-[0.66] xl:scale-[0.82] min-[1400px]:scale-[0.86] min-[1600px]:scale-100">
          <Perfil llegaron={llegaron} />
          {anima && AVISOS.map((n, i) => (
            <div key={`${vuelta}-${n.id}`} className="absolute -translate-1/2" style={{ left: `calc(50% + ${n.x}px)`, top: `calc(50% + ${n.y}px)` }}>
              <div className="at-entra" style={{ '--dx': `${-n.x}px`, '--dy': `${-n.y}px`, '--desde': `${n.y < 0 ? -60 : 60}px`, animationDelay: `${i * PASO}ms` } as CSSProperties}>
                <Tarjeta n={n} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
