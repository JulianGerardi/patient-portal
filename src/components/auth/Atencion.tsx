import { useEffect, useState } from 'react'
import fondo from '@/assets/login-atencion.png'

/* La imagen del login original con la atención animada: el pulso sube del asistente al paciente y del paciente al
   dentista (design-reference/portal.md, "Login"). Coordenadas en píxeles de la imagen (836 × 1286). */
const CICLO = '4.2s'
const X = 441
const DENTISTA = { x: 433, y: 327 }
const PACIENTE = { x: 445, y: 645 }
const TRAMOS = [
  { desde: 890, hasta: 738, t: [0.04, 0.3] },
  { desde: 552, hasta: 420, t: [0.36, 0.62] },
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
    <div aria-hidden className="absolute inset-0">
      <img src={fondo} alt="" className="absolute inset-0 size-full object-cover" />
      {anima && (
        <svg viewBox="0 0 836 1286" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
          {/* Órbitas lentas sobre los dos anillos. */}
          {[{ r: 165, dur: 16, n: 2 }, { r: 327, dur: 28, n: 3 }].map(({ r, dur, n }) =>
            Array.from({ length: n }, (_, i) => (
              <circle key={`${r}-${i}`} r={r === 165 ? 4 : 3.5} className="fill-dash-blue/60">
                <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`-${(i * dur) / n}s`} keyPoints={r === 165 ? '0;1' : '1;0'} keyTimes="0;1" calcMode="linear"
                  path={`M ${PACIENTE.x - 3} ${PACIENTE.y - r} a ${r} ${r} 0 1 1 -0.1 0 z`} />
              </circle>
            )),
          )}

          {/* Cada tramo: la línea se pinta de azul detrás del pulso. */}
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

          {/* Los puntos de paso se encienden cuando el pulso los cruza. */}
          {[{ y: 813, t: 0.17 }, { y: 484, t: 0.49 }].map(({ y, t }) => (
            <circle key={y} cx={X} cy={y} r={8} className="fill-dash-blue">
              <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${t - 0.01};${t + 0.01};0.86;1`} {...ciclo} />
            </circle>
          ))}

          {/* El paciente emite una onda al recibir el pulso. */}
          <circle cx={PACIENTE.x} cy={PACIENTE.y} fill="none" strokeWidth={2} className="stroke-dash-blue">
            <animate attributeName="r" values="92;92;92;168;168" keyTimes="0;0.29;0.3;0.6;1" {...ciclo} />
            <animate attributeName="opacity" values="0;0;0.6;0;0" keyTimes="0;0.29;0.3;0.6;1" {...ciclo} />
          </circle>

          {/* La atención llega al dentista: anillo azul y un halo que se expande. */}
          <circle cx={DENTISTA.x} cy={DENTISTA.y} r={93} fill="none" strokeWidth={4} className="stroke-dash-blue">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.61;0.64;0.88;1" {...ciclo} />
          </circle>
          <circle cx={DENTISTA.x} cy={DENTISTA.y} className="fill-dash-blue/10 stroke-dash-blue/40" strokeWidth={1.5}>
            <animate attributeName="r" values="93;93;93;150;150" keyTimes="0;0.61;0.62;0.95;1" {...ciclo} />
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.61;0.62;0.95;1" {...ciclo} />
          </circle>
        </svg>
      )}
    </div>
  )
}
