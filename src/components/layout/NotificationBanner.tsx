import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, X } from 'lucide-react'
import type { Notificacion } from '@/data/notificaciones'
import { cn } from '@/lib/utils'

/* En celular, el dedo alcanza 44 px de alto aunque el botón se vea de 24. */
const TOQUE = "relative max-sm:after:absolute max-sm:after:-inset-x-px max-sm:after:-inset-y-2.5 max-sm:after:content-['']"

/* Banner de tareas pendientes, arriba de la página. Muestra una por vez con flechas ‹ › y el contador; queda hasta que
   se descarta. Colapsable con la flecha (Julián, 2026-10-19): se achica a una tira con el total, para no perderlo de
   vista del todo; vuelve a abrirse igual de lleno que se dejó. No se guarda entre sesiones -a diferencia de ocultar
   una tarea puntual con la X, que si persiste en el store-, a validar si conviene que si lo haga. Ver
   design-reference/figma/modulos/header-sidebar.md. */
export function NotificationBanner({
  items, cursor, onCursor, onOcultar, interior,
}: {
  /** Portal: el ancho y padding del topbar, para que ícono, flecha y X caigan en línea con el logo y el avatar. */
  interior?: string
  items: Notificacion[]
  cursor: number
  onCursor: (i: number) => void
  /** Saca la tarea del banner; sigue sin leer y sigue en la campana. */
  onOcultar: (id: string) => void
}) {
  const [colapsado, setColapsado] = useState(false)
  /* Hacia dónde se pasó con ‹ ›: el aviso nuevo entra desde ese lado (README de figma, movimiento). */
  const [sentido, setSentido] = useState<1 | -1 | 0>(0)
  if (items.length === 0) return null
  const actual = items[cursor]
  const Icono = actual.icon
  const mover = (paso: number) => { setSentido(paso > 0 ? 1 : -1); onCursor((cursor + paso + items.length) % items.length) }
  const entra = sentido === 1 ? 'motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]'
    : sentido === -1 ? 'motion-safe:animate-[paso-vuelve_var(--duracion-lenta)_var(--ease-fluido)]' : ''

  if (colapsado) {
    return (
      <div className="flex w-full items-center justify-center border-b border-warn-fg/25 bg-warn-bg">
        <button
          type="button" onClick={() => setColapsado(false)}
          className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold text-attn-fg hover:bg-surface/60"
        >
          {items.length} pending {items.length === 1 ? 'notification' : 'notifications'}
          <ChevronDown aria-hidden className="size-3.5" />
        </button>
      </div>
    )
  }

  const contenido = (
    <>
      <span className={cn('flex shrink-0 items-center justify-center', interior && 'w-9')}>
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-surface text-attn-fg">
          <Icono className="size-3.5" />
        </span>
      </span>
      <span key={actual.id} className={cn('min-w-0', interior && 'max-sm:flex-1', entra)}>
        <span className={cn('block truncate text-[13px] font-semibold text-attn-fg', interior && 'max-sm:line-clamp-2 max-sm:leading-4 max-sm:whitespace-normal')}>{actual.titulo}</span>
        <span className="hidden truncate text-[12px] text-ink-medium sm:block">{actual.detalle}</span>
        {/* Portal, en celular: la acción va debajo del título; al lado no le dejaba lugar y el título quedaba en 0 px. */}
        {interior && <Link to={actual.to} className="text-[12px] font-semibold text-attn-fg underline sm:hidden">{actual.accion}</Link>}
      </span>
      <Link
        to={actual.to}
        className={cn(interior && 'max-sm:hidden', 'shrink-0 rounded-full border border-attn-fg/30 bg-surface px-2.5 py-0.5 text-[12px] font-semibold text-attn-fg transition-colors hover:border-attn-fg')}
      >
        {actual.accion}
      </Link>
      {items.length > 1 && (
        <span className="flex shrink-0 items-center gap-0.5 border-l border-attn-fg/20 pl-2">
          <button type="button" onClick={() => mover(-1)} aria-label="Previous notification" className={cn(TOQUE, 'flex size-6 items-center justify-center rounded-md text-attn-fg hover:bg-surface')}>
            <ChevronLeft className="size-4" />
          </button>
          <span className="text-[11px] font-semibold whitespace-nowrap text-attn-fg tabular-nums">{cursor + 1} of {items.length}</span>
          <button type="button" onClick={() => mover(1)} aria-label="Next notification" className={cn(TOQUE, 'flex size-6 items-center justify-center rounded-md text-attn-fg hover:bg-surface')}>
            <ChevronRight className="size-4" />
          </button>
        </span>
      )}
      <span className={cn('ml-auto flex shrink-0 items-center gap-0.5', interior && 'mr-1')}>
        <button
          type="button" onClick={() => setColapsado(true)} aria-label="Collapse banner" title="Collapse — shows again with the arrow"
          className={cn(TOQUE, 'flex size-6 items-center justify-center rounded-md text-attn-fg/70 hover:bg-surface hover:text-attn-fg')}
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button" onClick={() => onOcultar(actual.id)} aria-label={`Hide from banner: ${actual.titulo}`} title="Hide from banner — stays in notifications"
          className={cn(TOQUE, 'flex size-6 items-center justify-center rounded-md text-attn-fg/70 hover:bg-surface hover:text-attn-fg')}
        >
          <X className="size-4" />
        </button>
      </span>
    </>
  )

  /* El aviso ámbar del design system (tono warning de Alert), de punta a punta: la tarea, Review y el paginador
     juntos a la izquierda, la flecha para colapsar y la X al final a la derecha (Julián, 2026-10-13; antes iba del
     ancho de su contenido). Sin padding arriba ni a los costados, ni tope de ancho, ni esquinas redondeadas (Julián,
     2026-10-19, con una captura propia): ya no usa ANCHO_PAGINA, mide lo mismo que la columna de contenido entera
     (sidebar aparte), no el `max-w` que acota el resto de la página. El borde queda sólo abajo (Julián, 2026-10-20),
     igual que el colapsado: arriba, a la izquierda y a la derecha ya lo delimitan el header, el rail y el borde de
     la ventana. Ver header-sidebar.md. */
  if (interior) return (
    <div role="status" className="w-full border-b border-warn-fg/25 bg-warn-bg py-2 shadow-xs">
      <div className={cn(interior, 'flex items-center gap-3')}>{contenido}</div>
    </div>
  )
  return (
    <div role="status" className="flex w-full items-center gap-3 border-b border-warn-fg/25 bg-warn-bg py-2 pr-2 pl-3 shadow-xs">
      {contenido}
    </div>
  )
}
