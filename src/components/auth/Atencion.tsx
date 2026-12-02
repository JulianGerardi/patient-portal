import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import dentista from '@/assets/login-dentista.webp'
import paciente from '@/assets/login-paciente.webp'
import asistente from '@/assets/login-asistente.webp'
import { Globo, curva, plano, unidad, type Proyector } from './Globo'

/* La ilustración del login: las personas salen de puntos del mapa (Julián, 2026-12-02). Tres variantes con ?v=1|2|3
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

/* Animaciones de entrada: el pin cae y rebota; la persona sale del punto (translate al punto + escala). */
const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  .at-cae { animation: at-cae 700ms cubic-bezier(.3,1.5,.5,1) var(--d, 0ms) both }
  .at-sale { animation: at-sale 800ms cubic-bezier(.2,1.35,.4,1) var(--d, 0ms) both }
  .at-traza { animation: at-traza 600ms ease-out var(--d, 0ms) both }
  .at-onda { animation: at-onda 1100ms ease-out var(--d, 0ms) both }
}
@keyframes at-cae { from { transform: translateY(-240px); opacity: 0 } 40% { opacity: 1 } }
@keyframes at-sale { from { transform: translate(var(--dx), var(--dy)) scale(.15); opacity: 0 } 30% { opacity: 1 } }
@keyframes at-traza { from { stroke-dashoffset: 1 } }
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

/** El pin de ubicación con el ícono de Confidentally (GalleryVerticalEnd del logo de la app), la punta en (x, y). */
function Pin({ x, y, escala = 1 }: { x: number; y: number; escala?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${escala})`}>
      <ellipse cx={0} cy={2} rx={13} ry={4} className="fill-ink/15" />
      <path d="M0 0C-6-14-28-28-28-46A28 28 0 1 1 28-46C28-28 6-14 0 0Z" className="fill-dash-blue stroke-surface" strokeWidth={2} />
      <g transform="translate(0 -46) scale(1.25) translate(-12 -12)" fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-surface">
        <path d="M7 2h10M5 6h14" />
        <rect width={18} height={12} x={3} y={10} rx={2} />
      </g>
    </g>
  )
}

/** Sale del punto (px, py) hacia (x, y). */
const sale = (x: number, y: number, px: number, py: number, d: number): CSSProperties =>
  ({ '--dx': `${px - x}px`, '--dy': `${py - y}px`, '--d': `${d}ms`, transformOrigin: `${x}px ${y}px` }) as CSSProperties

/* 1 · Pin: el pin de Confidentally cae en el globo y, al tocarlo, salen las tres personas; tocarlo lo repite. */
function VariantePin({ anima }: { anima: boolean }) {
  const [vez, setVez] = useState(0)
  const PIN = { x: 400, y: 500 }
  const GENTE = [
    { src: dentista, x: 215, y: 300 },
    { src: paciente, x: 615, y: 430 },
    { src: asistente, x: 285, y: 735 },
  ]
  return (
    <g key={vez}>
      <circle cx={PIN.x} cy={PIN.y} r={0} fill="none" strokeWidth={2} className="at-onda stroke-dash-blue" style={{ '--d': '600ms' } as CSSProperties} />
      {GENTE.map((g, i) => (
        <line key={i} x1={PIN.x} y1={PIN.y - 46} x2={g.x} y2={g.y} pathLength={1} strokeDasharray={1} strokeWidth={1.5} className="at-traza stroke-dash-blue/35" style={{ '--d': `${750 + i * 140}ms` } as CSSProperties} />
      ))}
      {anima && GENTE.map((g, i) => (
        <g key={`p${i}`}>
          <circle r={6} className="fill-dash-blue">
            <animateMotion path={`M${PIN.x} ${PIN.y - 46}L${g.x} ${g.y}`} dur={`${CICLO}s`} begin={`${2 + i * 1.4}s`} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.3;1" calcMode="linear" />
            <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.02;0.28;0.3;1" dur={`${CICLO}s`} begin={`${2 + i * 1.4}s`} repeatCount="indefinite" />
          </circle>
          <circle cx={g.x} cy={g.y} fill="none" strokeWidth={2} className="stroke-dash-blue">
            <animate attributeName="r" values={`${R};${R};${R + 40};${R + 40}`} keyTimes="0;0.3;0.65;1" dur={`${CICLO}s`} begin={`${2 + i * 1.4}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes="0;0.299;0.3;0.65;1" dur={`${CICLO}s`} begin={`${2 + i * 1.4}s`} repeatCount="indefinite" />
          </circle>
        </g>
      ))}
      {GENTE.map((g, i) => (
        <g key={`g${i}`} className="at-sale" style={sale(g.x, g.y, PIN.x, PIN.y - 46, 700 + i * 140)}>
          <Persona src={g.src} x={g.x} y={g.y} />
        </g>
      ))}
      <g className="at-cae cursor-pointer" onClick={() => setVez((v) => v + 1)}>
        <Pin x={PIN.x} y={PIN.y} escala={1.4} />
      </g>
    </g>
  )
}

/* 2 · Ciudades: el globo se mece y cada persona sale de su ciudad y viaja con ella; el pulso va por los arcos. */
const CIUDADES = [
  { src: asistente, punto: unidad(-23.5, -46.6) },
  { src: paciente, punto: unidad(40.7, -74) },
  { src: dentista, punto: unidad(40.4, -3.7) },
]
const ARCOS = [curva(CIUDADES[0].punto, CIUDADES[1].punto), curva(CIUDADES[1].punto, CIUDADES[2].punto)]
const ALTO = 100

function VarianteCiudades({ anima }: { anima: boolean }) {
  const grupos = useRef<(SVGGElement | null)[]>([])
  const arcos = useRef<(SVGPathElement | null)[]>([])
  const cometas = useRef<(SVGCircleElement | null)[]>([])
  const ondas = useRef<(SVGCircleElement | null)[]>([])

  const cuadro = (proy: Proyector, seg: number) => {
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

/* 3 · Plano: un pin de Confidentally cae en cada ciudad y de cada uno sale su persona; tocar un pin la vuelve a sacar. */
const LUGARES = [
  { src: paciente, lugar: plano(34, -118) },
  { src: dentista, lugar: plano(40.4, -3.7) },
  { src: asistente, lugar: plano(-33.9, 18.4) },
]
const SOBRE = 140

function VariantePlano({ anima }: { anima: boolean }) {
  const [veces, setVeces] = useState([0, 0, 0])
  const arco = (a: number, b: number) => {
    const [x1, y1] = LUGARES[a].lugar, [x2, y2] = LUGARES[b].lugar
    return `M${x1} ${y1}Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 120} ${x2} ${y2}`
  }
  const TRAMOS = [arco(0, 1), arco(1, 2)]
  return (
    <>
      {TRAMOS.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" pathLength={1} strokeDasharray={1} strokeWidth={1.5} className="at-traza stroke-dash-blue/45" style={{ '--d': `${1700 + i * 200}ms` } as CSSProperties} />
          {anima && (
            <circle r={6} className="fill-dash-blue">
              <animateMotion path={d} dur={`${CICLO}s`} begin="2.2s" repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes={i === 0 ? '0;0.05;0.35;1' : '0;0.45;0.75;1'} calcMode="linear" />
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={i === 0 ? '0;0.049;0.05;0.35;0.351;1' : '0;0.449;0.45;0.75;0.751;1'} dur={`${CICLO}s`} begin="2.2s" repeatCount="indefinite" />
            </circle>
          )}
        </g>
      ))}
      {LUGARES.map(({ src, lugar: [x, y] }, i) => (
        <g key={`${i}-${veces[i]}`}>
          <circle cx={x} cy={y} r={0} fill="none" strokeWidth={2} className="at-onda stroke-dash-blue" style={{ '--d': `${veces[i] ? 450 : 650 + i * 400}ms` } as CSSProperties} />
          <g className="at-sale" style={sale(x, y - SOBRE, x, y - 60, veces[i] ? 450 : 750 + i * 400)}>
            <line x1={x} y1={y - 72} x2={x} y2={y - SOBRE + R + 4} strokeWidth={2} className="stroke-dash-blue/50" />
            <Persona src={src} x={x} y={y - SOBRE} />
          </g>
          <g className="at-cae cursor-pointer" style={{ '--d': `${veces[i] ? 0 : 200 + i * 400}ms` } as CSSProperties} onClick={() => setVeces((v) => v.map((n, k) => (k === i ? n + 1 : n)))}>
            <Pin x={x} y={y} />
          </g>
        </g>
      ))}
    </>
  )
}

export function Atencion() {
  const anima = useMovimiento()
  const [params] = useSearchParams()
  const v = params.get('v') ?? '1'
  if (v === '2') return <VarianteCiudades anima={anima} />
  return (
    <>
      <Globo anima={anima} forma={v === '3' ? 'plano' : 'globo'} />
      <svg viewBox="0 100 800 800" className="absolute inset-0 size-full p-8" aria-hidden>
        <style>{ESTILOS}</style>
        {v === '3' ? <VariantePlano anima={anima} /> : <VariantePin anima={anima} />}
      </svg>
    </>
  )
}

