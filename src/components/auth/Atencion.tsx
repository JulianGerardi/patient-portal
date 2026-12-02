import { useEffect, useState } from 'react'
import dentista from '@/assets/login-dentista.webp'
import paciente from '@/assets/login-paciente.webp'
import asistente from '@/assets/login-asistente.webp'
import { MAPA } from './mapa'

/* Red de conexión paciente–dentista sobre un mapa: las ciudades laten y el paciente responde cuando le llega el pulso
   (design-reference/portal.md, "Login"). */
const CICLO = '4.2s'
const X = 400
const R = 78
const AVATARES = [
  { src: dentista, y: 210 },
  { src: paciente, y: 500 },
  { src: asistente, y: 790 },
]
const TRAMOS = [
  { desde: 700, hasta: 590, t: [0.04, 0.3] },
  { desde: 410, hasta: 300, t: [0.36, 0.62] },
] as const
const PASOS = [{ y: 645, t: 0.17 }, { y: 355, t: 0.49 }]
const CIUDADES = [
  [149.5, 464.3], [242.5, 448.7], [194.5, 500.7], [302.5, 594.2], [440.5, 615],
  [482.5, 396.7], [566.5, 479.9], [623.5, 537], [698.5, 459.1], [722.5, 615],
] as const

const ciclo = { dur: CICLO, repeatCount: 'indefinite' } as const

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

export function Atencion() {
  const anima = useMovimiento()
  return (
    <svg aria-hidden viewBox="0 100 800 800" className="absolute inset-0 size-full p-8">
      <path d={MAPA} strokeWidth={3.2} strokeLinecap="round" className="stroke-dash-blue/25" />

      {CIUDADES.map(([x, y], i) => (
        <g key={i}>
          {anima && [0, 1].map((n) => (
            <circle key={n} cx={x} cy={y} fill="none" strokeWidth={1.5} className="stroke-dash-blue">
              <animate attributeName="r" values="4;30" dur="3.6s" begin={`${-(i * 0.7 + n * 1.8)}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0" dur="3.6s" begin={`${-(i * 0.7 + n * 1.8)}s`} repeatCount="indefinite" />
            </circle>
          ))}
          <circle cx={x} cy={y} r={4.5} className="fill-dash-blue" />
        </g>
      ))}

      {TRAMOS.map(({ desde, hasta }) => (
        <line key={desde} x1={X} y1={desde} x2={X} y2={hasta} strokeWidth={2} strokeDasharray="5 6" className="stroke-dash-blue/40" />
      ))}
      {PASOS.map(({ y }) => <circle key={y} cx={X} cy={y} r={6} className="fill-dash-blue/40" />)}

      {/* El paciente sólo late cuando le toca el pulso (t = 0.30). */}
      {anima && [0.3, 0.38].map((t) => (
        <circle key={t} cx={X} cy={500} fill="none" strokeWidth={2} className="stroke-dash-blue">
          <animate attributeName="r" values={`${R};${R};${R + 60};${R + 60}`} keyTimes={`0;${t};${t + 0.3};1`} {...ciclo} />
          <animate attributeName="opacity" values="0;0;0.7;0;0" keyTimes={`0;${t - 0.001};${t};${t + 0.3};1`} {...ciclo} />
        </circle>
      ))}

      {AVATARES.map(({ src, y }) => <image key={src} href={src} x={X - R} y={y - R} width={2 * R} height={2 * R} />)}

      {anima && (
        <>
          {TRAMOS.map(({ desde, hasta, t: [a, b] }) => (
            <g key={desde}>
              <line x1={X} y1={desde} x2={X} y2={hasta} strokeWidth={3} strokeLinecap="round" strokeDasharray={desde - hasta} className="stroke-dash-blue">
                <animate attributeName="stroke-dashoffset" values={`${desde - hasta};${desde - hasta};0;0`} keyTimes={`0;${a};${b};1`} {...ciclo} />
                <animate attributeName="opacity" values="0;0;0.8;0.8;0" keyTimes={`0;${a - 0.01};${a};0.86;1`} {...ciclo} />
              </line>
              <circle cx={X} r={7} className="fill-dash-blue">
                <animate attributeName="cy" values={`${desde};${desde};${hasta};${hasta}`} keyTimes={`0;${a};${b};1`} {...ciclo} />
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${a - 0.01};${a + 0.01};${b - 0.02};${b + 0.02};1`} {...ciclo} />
              </circle>
            </g>
          ))}
          {PASOS.map(({ y, t }) => (
            <circle key={y} cx={X} cy={y} r={7} className="fill-dash-blue">
              <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${t - 0.01};${t + 0.01};0.86;1`} {...ciclo} />
            </circle>
          ))}
        </>
      )}
    </svg>
  )
}
