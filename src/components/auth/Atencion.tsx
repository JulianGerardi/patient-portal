import { useEffect, useState } from 'react'
import dentista from '@/assets/login-dentista.png'
import paciente from '@/assets/login-paciente.png'
import asistente from '@/assets/login-asistente.png'

/* La ilustración del login original sobre el gradiente de la app madre; sólo se anima el pulso de la línea central
   (design-reference/portal.md, "Login"). Coordenadas de la imagen original (836 × 1286). */
const CICLO = '4.2s'
const X = 441
const R = 91
const AVATARES = [
  { src: dentista, x: 433, y: 327 },
  { src: paciente, x: 445, y: 645 },
  { src: asistente, x: 445, y: 980 },
]
const TRAMOS = [
  { desde: 890, hasta: 738, t: [0.04, 0.3] },
  { desde: 552, hasta: 420, t: [0.36, 0.62] },
] as const
const PASOS = [{ y: 813, t: 0.17 }, { y: 484, t: 0.49 }]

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
    <svg aria-hidden viewBox="80 190 724 920" className="absolute inset-0 size-full p-10">
      {/* Los dos anillos de la imagen original. */}
      {[327, 165].map((r) => (
        <circle key={r} cx={442} cy={650} r={r} strokeWidth={1.5} className="fill-surface/35 stroke-surface" />
      ))}

      {/* La línea que une asistente, paciente y dentista, con sus puntos de paso. */}
      {TRAMOS.map(({ desde, hasta }) => (
        <line key={desde} x1={X} y1={desde} x2={X} y2={hasta} strokeWidth={2} strokeDasharray="5 6" className="stroke-line" />
      ))}
      {PASOS.map(({ y }) => <circle key={y} cx={X} cy={y} r={7} className="fill-line" />)}

      {AVATARES.map(({ src, x, y }) => <image key={src} href={src} x={x - R} y={y - R} width={2 * R} height={2 * R} />)}

      {anima && (
        <>
          {/* Cada tramo se pinta de azul detrás del pulso, que sube del asistente al dentista. */}
          {TRAMOS.map(({ desde, hasta, t: [a, b] }) => (
            <g key={desde}>
              <line x1={X} y1={desde} x2={X} y2={hasta} strokeWidth={3} strokeLinecap="round" strokeDasharray={desde - hasta} className="stroke-dash-blue">
                <animate attributeName="stroke-dashoffset" values={`${desde - hasta};${desde - hasta};0;0`} keyTimes={`0;${a};${b};1`} {...ciclo} />
                <animate attributeName="opacity" values="0;0;0.7;0.7;0" keyTimes={`0;${a - 0.01};${a};0.86;1`} {...ciclo} />
              </line>
              <circle cx={X} r={7} className="fill-dash-blue">
                <animate attributeName="cy" values={`${desde};${desde};${hasta};${hasta}`} keyTimes={`0;${a};${b};1`} {...ciclo} />
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${a - 0.01};${a + 0.01};${b - 0.02};${b + 0.02};1`} {...ciclo} />
              </circle>
            </g>
          ))}
          {PASOS.map(({ y, t }) => (
            <circle key={y} cx={X} cy={y} r={8} className="fill-dash-blue">
              <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${t - 0.01};${t + 0.01};0.86;1`} {...ciclo} />
            </circle>
          ))}
        </>
      )}
    </svg>
  )
}
