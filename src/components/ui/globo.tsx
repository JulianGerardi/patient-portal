import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

/* El contador de la app: punto y número azul al lado de lo que cuenta ("Appointments · 9"), con la estructura del rótulo
   de la Waiting Room ("CHECKED IN · 1"); toma el tamaño de letra del texto que acompaña. Sólo la campana va en globo
   rojo (`aviso`): es lo único que pide atención. Cero no se muestra, tope 99+, y el texto dice qué se cuenta (README,
   "Contadores", 2026-11-28). */
export function Globo({ n, texto, valor, invertido, sinTooltip, aviso, punto, className }: {
  n: number
  /** Qué se cuenta, en singular y plural ("appointment to check in"): lo dicen el tooltip y el lector de pantalla. */
  texto: [string, string]
  /** Lo que se ve en vez del número, para una proporción ("7/9"). Con valor, el cero también se muestra. */
  valor?: string
  /** Sobre un fondo azul (un filtro aplicado, un contador abierto): punto y número en blanco. */
  invertido?: boolean
  /** Dentro de un botón no va tooltip: alcanza con el texto para el lector. */
  sinTooltip?: boolean
  /** El globo rojo de la campana: avisa que hay algo sin leer. */
  aviso?: boolean
  /** El rojo de `aviso` sin número: algo pendiente en un botón de ícono (el PDF de Pending task). */
  punto?: boolean
  className?: string
}) {
  /* Salta cuando sube la cuenta (llegó algo, se aplicó un filtro, se marcó sin leer); al cargar no. */
  const previo = useRef(n)
  const [saltos, setSaltos] = useState(0)
  useEffect(() => {
    if (n > previo.current) setSaltos((s) => s + 1)
    previo.current = n
  }, [n])
  if (n <= 0 && valor === undefined) return null
  const nombre = n === 1 ? texto[0] : texto[1]
  const detalle = `${valor ?? n} ${nombre}`
  const numero = valor ?? (n > 99 ? '99+' : n)
  /* El número se lee como está y el lector suma qué se cuenta; con "99+" lee el número exacto. */
  const contenido = numero === '99+'
    ? <><span aria-hidden>{numero}</span><span className="sr-only">{detalle}</span></>
    : <>{numero}<span className="sr-only"> {nombre}</span></>
  const globo = punto ? (
    <span data-slot="globo" className={cn('size-2 shrink-0 rounded-full bg-dash-bad-fg dark:bg-dash-bad-hover', className)}>
      <span className="sr-only">{detalle}</span>
    </span>
  ) : aviso ? (
    <span
      key={saltos}
      data-slot="globo"
      className={cn(
        saltos > 0 && 'motion-safe:animate-[salto_var(--duracion-lenta)_var(--ease-fluido)]',
        'inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-dash-bad-fg px-1 text-[10px] leading-none font-semibold whitespace-nowrap text-white tabular-nums dark:bg-dash-bad-hover',
        className,
      )}
    >
      {contenido}
    </span>
  ) : (
    <span
      key={saltos} data-slot="globo"
      className={cn('inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap tabular-nums', saltos > 0 && 'motion-safe:animate-[salto_var(--duracion-lenta)_var(--ease-fluido)]', className)}
    >
      <span aria-hidden className={invertido ? 'text-white/70' : 'text-ink-faint'}>·</span>
      <span className={cn('font-semibold', invertido ? 'text-white' : 'text-dash-blue')}>{contenido}</span>
    </span>
  )
  if (sinTooltip) return globo
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{globo}</TooltipTrigger>
        <TooltipContent className="bg-tooltip text-[12px] font-normal text-white">{detalle}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
