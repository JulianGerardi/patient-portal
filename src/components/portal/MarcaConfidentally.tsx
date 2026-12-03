import { useId } from 'react'

const ARCOS = [105.5, 70.5, 35.5].map((r) => { const d = r * Math.SQRT1_2; return `M${d} ${-d}A${r} ${r} 0 1 0 ${d} ${d}` }).join('')

/** La "C" de Confidentally (tres arcos abiertos a 45°): a color o tenue, como marca de agua (portal.md, "Marca"). */
export function MarcaConfidentally({ tono = 'color', className }: { tono?: 'color' | 'tenue'; className?: string }) {
  const id = useId()
  return (
    <svg viewBox="-133 -116 232 232" aria-hidden className={className}>
      <defs>
        <linearGradient id={id} x1="-114" x2="80" gradientUnits="userSpaceOnUse">
          {tono === 'color'
            ? <><stop stopColor="#1d56bc" /><stop offset="1" stopColor="#35a7e0" /></>
            : <><stop stopColor="#a1a1aa" stopOpacity=".22" /><stop offset=".55" stopColor="#a1a1aa" stopOpacity=".12" /><stop offset="1" stopColor="#a1a1aa" stopOpacity="0" /></>}
        </linearGradient>
      </defs>
      <path d={ARCOS} fill="none" stroke={`url(#${id})`} strokeWidth="17" />
    </svg>
  )
}
