import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ICONO_TACHO } from '@/lib/estilos'
import { createPortal } from 'react-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/ui/empty-state'
import { Button } from '@/components/ui/button'
import { Pill, type PillTone } from '@/components/ui/pill'
import type { ClinicalItem } from '@/data/clinicalItems'

/* Figma 3646:59881 — al abrir una card clínica, la card se pinta de azul y
   cuelga un popup debajo con la lista de ítems. */

/* Con el lenguaje de los menús de la app: fondo blanco, filas con hover gris, Pill y botones estándar (clinical-mode.md,
   2026-11-28). */
const TONO: Record<ClinicalItem['status'], PillTone> = { Prescribed: 'info', Completed: 'success' }

export function ClinicalPopover({
  title,
  anchor,
  items,
  onAdd,
  onEdit,
  onDelete,
  onClose,
  anchoMinimo = 360,
}: {
  title: string
  anchor: DOMRect
  /** Ancho mínimo del panel; colgado de un contador de la barra clínica, el del dashboard (560). */
  anchoMinimo?: number
  items: ClinicalItem[]
  /** Sin onAdd/onEdit/onDelete queda de sólo lectura (portal del paciente: lo carga el dentista). */
  onAdd?: () => void
  onEdit?: (it: ClinicalItem) => void
  onDelete?: (it: ClinicalItem) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (ref.current && !ref.current.contains(t) && !t.closest?.('[data-clinical-card]')) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
    }
  }, [onClose])

  /* Cuelga debajo del ancla y alineado a su borde izquierdo. Si no entra
     hacia abajo, se corre para arriba en vez de obligar a scrollear.

     Toma el ancho del ancla, pero nunca menos de 300: colgado de una card del
     dashboard eso es el ancho de la card, y colgado de un contador de la barra
     clínica —46px— el panel quedaba en una tira ilegible. */
  const ancho = Math.min(Math.max(anchor.width, anchoMinimo), window.innerWidth - 16)
  const left = Math.max(8, Math.min(anchor.left, window.innerWidth - ancho - 8)) + window.scrollX
  const [top, setTop] = useState(anchor.bottom + 6 + window.scrollY)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const alto = el.offsetHeight
    const cabeAbajo = anchor.bottom + 6 + alto <= window.innerHeight - 12
    const y = cabeAbajo
      ? anchor.bottom + 6
      : Math.max(12, Math.min(anchor.top - 6 - alto, window.innerHeight - alto - 12))
    setTop(y + window.scrollY)
  }, [anchor.bottom, anchor.top])

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-label={title}
      style={{ left, top, width: ancho }}
      className="motion-safe:animate-[fab-panel-in_var(--duracion-media)_var(--ease-fluido)] absolute z-40 origin-top rounded-lg bg-popover p-1.5 text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      <div className="flex flex-col gap-0.5">
        {items.length === 0 && (
          <EmptyState title="Nothing recorded" detail={onAdd ? `No ${title.toLowerCase()} for this patient yet.` : 'Your dentist has not recorded anything yet.'} className="py-6" />
        )}

        {items.map((it) => (
          <div
            key={it.id}
            className="rounded-md px-2.5 py-2 transition-colors hover:bg-surface-muted"
          >
            {/* El nombre va en su propia línea. Compartiendo fila con la pill,
                el "Since" y los dos íconos, en un panel angosto se truncaba
                hasta desaparecer: colgado del contador de la barra clínica no
                se leía qué medicación era. */}
            <div className="flex items-start gap-2">
              <span className="min-w-0 flex-1 text-[13px] font-semibold break-words text-ink">
                {it.name}
              </span>
              <Pill tone={TONO[it.status]} size="sm" className="shrink-0">{it.status}</Pill>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <span className="min-w-0 flex-1 truncate text-[11px] tracking-wide text-ink-muted">
                {it.detail}
              </span>
              <span className="shrink-0 text-[11px] text-ink-muted">Since: {it.since}</span>
              {onEdit && (
                <Button variant="ghost" size="sm" iconOnly aria-label={`Edit ${it.name}`} onClick={() => onEdit(it)} className="-my-1.5">
                  <Pencil />
                </Button>
              )}
              {onDelete && (
                <button
                  type="button"
                  aria-label={`Delete ${it.name}`}
                  onClick={() => onDelete(it)}
                  className={cn(ICONO_TACHO, '-my-1.5')}
                >
                  <Trash2 className="size-4" />
                </button>
              )}
            </div>
          </div>
        ))}

        {/* Alta desde el propio listado; el botón + de la card hace lo mismo. */}
        {onAdd && (
          <Button variant="secondary" size="sm" onClick={onAdd} className="mt-1 w-full">
            <Plus /> Add {title}
          </Button>
        )}
      </div>
    </div>,
    document.body,
  )
}
