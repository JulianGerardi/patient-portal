import { useEffect, useRef, useState, type CSSProperties } from 'react'
import dentista from '@/assets/login-dentista.webp'
import paciente from '@/assets/login-paciente.webp'
import asistente from '@/assets/login-asistente.webp'
import { Globo, curva, unidad, type Proyector } from './Globo'

/* La ilustración del login: globo con las personas saliendo de sus ciudades y globos chicos por todo el mundo
   (design-reference/portal.md, "Login"). Todo en el viewBox 0 100 800 800 que comparte con Globo. */
const R = 56
const CICLO = 4.2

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

/* La persona sale del punto (translate al punto + escala); los puntos del mundo laten de a uno. */
const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  .at-sale { animation: at-sale 800ms cubic-bezier(.2,1.35,.4,1) var(--d, 0ms) both }
  .at-late { animation: at-late 4.8s ease-out var(--d, 0ms) infinite }
  .at-onda { animation: at-onda 1100ms ease-out var(--d, 0ms) both }
}
@keyframes at-sale { from { transform: translate(var(--dx), var(--dy)) scale(.15); opacity: 0 } 30% { opacity: 1 } }
@keyframes at-late { from { r: 3; opacity: .5 } 40%, to { r: 22; opacity: 0 } }
@keyframes at-onda { from { r: 6; opacity: .6 } to { r: 80; opacity: 0 } }
`

/** Una persona: anillo azul suave y la foto. */
function Persona({ src, x, y, r = R }: { src: string; x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r + 4} className="fill-surface/70 stroke-dash-blue/25" strokeWidth={1.5} />
      <image href={src} x={x - r} y={y - r} width={2 * r} height={2 * r} />
    </>
  )
}

/** Sale del punto (px, py) hacia (x, y). */
const sale = (x: number, y: number, px: number, py: number, d: number): CSSProperties =>
  ({ '--dx': `${px - x}px`, '--dy': `${py - y}px`, '--d': `${d}ms`, transformOrigin: `${x}px ${y}px` }) as CSSProperties

/* Globos chicos de pacientes y dentistas por todo el mundo (Julián: "marcamos este de global"); el diente es el ToothIcon de red-clone. */
const DIENTE = 'M7.6 2C4.9 2 3 4.1 3 7.1c0 1.8.4 3 .9 4.6.4 1.4.6 2.7.8 4.4.2 2 .5 4.6 2 4.6 1.4 0 1.8-1.8 2.2-4.1.3-1.8.6-3.2 1.4-3.2h1.4c.8 0 1.1 1.4 1.4 3.2.4 2.3.8 4.1 2.2 4.1 1.5 0 1.8-2.6 2-4.6.2-1.7.4-3 .8-4.4.5-1.6.9-2.8.9-4.6C21 4.1 19.1 2 16.4 2c-1.6 0-2.7.6-4.4.6S9.2 2 7.6 2Z'
type Quien = 'paciente' | 'dentista'
const MUNDO: [number, number, Quien][] = [
  [34, -118.2, 'paciente'], [19.4, -99.1, 'dentista'], [49.3, -123.1, 'dentista'], [25.8, -80.2, 'paciente'],
  [4.7, -74.1, 'dentista'], [-12, -77, 'paciente'], [-34.6, -58.4, 'paciente'], [-33.4, -70.6, 'dentista'],
  [-3.1, -60, 'dentista'], [-8, -34.9, 'paciente'], [64.1, -21.9, 'dentista'], [14.7, -17.4, 'paciente'],
  [6.5, 3.4, 'dentista'], [-33.9, 18.4, 'paciente'], [41.9, 12.5, 'paciente'], [30, 31.2, 'dentista'],
  [55.8, 37.6, 'dentista'], [25.2, 55.3, 'paciente'], [19.1, 72.9, 'dentista'], [35.7, 139.7, 'paciente'],
  [-33.9, 151.2, 'dentista'], [1.35, 103.8, 'paciente'], [61.2, -149.9, 'paciente'], [21.3, -157.9, 'dentista'],
]
const PUNTOS_MUNDO = MUNDO.map(([lat, lng]) => unidad(lat, lng))
const r = 13, TALLO = 26

function Mini({ quien }: { quien: Quien }) {
  return (
    <>
      <line y1={-3} y2={-TALLO + r} strokeWidth={1.5} className="stroke-dash-blue/40" />
      <circle cy={-TALLO} r={r} strokeWidth={1.5} className="fill-surface stroke-dash-blue/40" />
      <g transform={`translate(-7 ${-TALLO - 7}) scale(${14 / 24})`}>
        {quien === 'dentista'
          ? <path d={DIENTE} className="fill-dash-blue" />
          : <g fill="none" strokeWidth={2.4} strokeLinecap="round" className="stroke-dash-blue"><circle cx={12} cy={8} r={4} /><path d="M20 21a8 8 0 0 0-16 0" /></g>}
      </g>
    </>
  )
}

/* El globo se mece y cada persona sale de su ciudad y viaja con ella; el pulso va por los arcos. */
const CIUDADES = [
  { src: asistente, punto: unidad(-23.5, -46.6) },
  { src: paciente, punto: unidad(40.7, -74) },
  { src: dentista, punto: unidad(40.4, -3.7) },
]
const ARCOS = [curva(CIUDADES[0].punto, CIUDADES[1].punto), curva(CIUDADES[1].punto, CIUDADES[2].punto)]
const ALTO = 100

function Ciudades({ anima }: { anima: boolean }) {
  const grupos = useRef<(SVGGElement | null)[]>([])
  const arcos = useRef<(SVGPathElement | null)[]>([])
  const cometas = useRef<(SVGCircleElement | null)[]>([])
  const ondas = useRef<(SVGCircleElement | null)[]>([])
  const minis = useRef<(SVGGElement | null)[]>([])

  const cuadro = (proy: Proyector, seg: number) => {
    PUNTOS_MUNDO.forEach((p, i) => {
      const [x, y, z] = proy(p)
      const g = minis.current[i]
      if (g) { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = String(0.75 * Math.max(0, Math.min(1, z * 4))) }
    })
    CIUDADES.forEach((c, i) => {
      const [x, y, z] = proy(c.punto)
      const g = grupos.current[i]
      if (g) { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = String(Math.max(0, Math.min(1, z * 3))) }
    })
    const t = (seg % CICLO) / CICLO
    ARCOS.forEach((pts, i) => {
      const q = pts.map(proy)
      arcos.current[i]?.setAttribute('d', q.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''))
      const [a, b] = i === 0 ? [0.05, 0.35] : [0.45, 0.75]
      const k = (t - a) / (b - a)
      const cometa = cometas.current[i]
      if (cometa) {
        const p = q[Math.round(Math.max(0, Math.min(1, k)) * (q.length - 1))]
        cometa.setAttribute('cx', p[0].toFixed(1)); cometa.setAttribute('cy', p[1].toFixed(1))
        cometa.style.opacity = anima && k > 0 && k < 1 ? '1' : '0'
      }
      /* La persona de destino late cuando le llega el pulso. */
      const onda = ondas.current[i + 1]
      const u = (t - b) / 0.3
      if (onda) { onda.setAttribute('r', String(R + 40 * Math.max(0, u))); onda.style.opacity = anima && u > 0 && u < 1 ? String(0.7 * (1 - u)) : '0' }
    })
  }

  return (
    <>
      <Globo anima={anima} vaiven inicio={-40} onFrame={cuadro} />
      <svg aria-hidden viewBox="0 100 800 800" className="absolute inset-0 size-full p-8">
        <style>{ESTILOS}</style>
        {MUNDO.map(([, , quien], i) => (
          <g key={i} ref={(el) => { minis.current[i] = el }} style={{ opacity: 0 }}>
            <circle r={3} fill="none" strokeWidth={1.5} className="at-late stroke-dash-blue" style={{ '--d': `${1500 + ((i * 7) % MUNDO.length) * 200}ms`, opacity: 0 } as CSSProperties} />
            <circle r={3} className="fill-dash-blue/70" />
            <g className="at-sale" style={sale(0, -TALLO, 0, 0, 900 + ((i * 5) % MUNDO.length) * 60)}>
              <Mini quien={quien} />
            </g>
          </g>
        ))}
        {ARCOS.map((_, i) => <path key={i} ref={(el) => { arcos.current[i] = el }} fill="none" strokeWidth={2} strokeDasharray="5 5" className="stroke-dash-blue/70" />)}
        {CIUDADES.map((c, i) => (
          <g key={i} ref={(el) => { grupos.current[i] = el }}>
            <circle r={0} fill="none" strokeWidth={2} className="at-onda stroke-dash-blue" style={{ '--d': `${300 + i * 350}ms` } as CSSProperties} />
            <circle r={6} className="fill-dash-blue" />
            <line y1={-6} y2={-ALTO + R + 4} strokeWidth={2} className="stroke-dash-blue/50" />
            <circle ref={(el) => { ondas.current[i] = el }} cy={-ALTO} r={R} fill="none" strokeWidth={2} className="stroke-dash-blue" style={{ opacity: 0 }} />
            <g className="at-sale" style={sale(0, -ALTO, 0, 0, 400 + i * 350)}>
              <Persona src={c.src} x={0} y={-ALTO} />
            </g>
          </g>
        ))}
        {ARCOS.map((_, i) => <circle key={i} ref={(el) => { cometas.current[i] = el }} r={6} className="fill-dash-blue" style={{ opacity: 0 }} />)}
      </svg>
    </>
  )
}

export function Atencion() {
  return <Ciudades anima={useMovimiento()} />
}
