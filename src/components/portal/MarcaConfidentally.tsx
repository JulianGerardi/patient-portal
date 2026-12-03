import { useId } from 'react'

const ARCOS = [105.5, 70.5, 35.5].map((r) => { const d = r * Math.SQRT1_2; return `M${d} ${-d}A${r} ${r} 0 1 0 ${d} ${d}` }).join('')

/** La "C" de Confidentally (tres arcos abiertos a 45°), corrida 7 unidades a la derecha para que se vea centrada (portal.md, "Marca"). */
export function MarcaConfidentally({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg viewBox="-140 -116 232 232" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="-114" x2="80" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1d56bc" />
          <stop offset="1" stopColor="#35a7e0" />
        </linearGradient>
      </defs>
      <path d={ARCOS} fill="none" stroke={`url(#${id})`} strokeWidth="17" />
    </svg>
  )
}
