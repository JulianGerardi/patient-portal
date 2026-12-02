import { useEffect, useLayoutEffect, useRef } from 'react'
import { ScanEye } from 'lucide-react'
import { Tabs } from '@/components/ui/tabs'
import { REVISIONES, usePreferencias, type Revision } from '@/data/preferencias'

const TABS = REVISIONES.map((r) => ({ value: r.id as Revision, label: r.tab }))

/** La tira de arriba, sólo para el equipo (portal.md, "WCAG"): el paciente no la ve; se saca antes de producción. */
export function BarraRevision() {
  const { revision, setRevision } = usePreferencias()
  const ref = useRef<HTMLElement>(null)
  const activa = REVISIONES.find((r) => r.id === revision)!

  /* Su alto queda en --alto-mejoras: el portal, el visor y los drawers arrancan debajo. */
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const raiz = document.documentElement
    const medir = () => raiz.style.setProperty('--alto-mejoras', `${el.offsetHeight}px`)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => { ro.disconnect(); raiz.style.removeProperty('--alto-mejoras') }
  }, [])
  useEffect(() => {
    ref.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [revision])

  return (
    <section ref={ref} aria-label="Review tools" data-no-traducir data-propuestas className="fixed inset-x-0 top-0 z-[60] border-b border-line bg-surface-muted/95 backdrop-blur">
      <div className="flex items-center gap-3 px-3 py-1.5 sm:px-6">
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase max-sm:hidden">
          <ScanEye className="size-3.5 text-dash-blue" /> Review · WCAG 2.2
        </span>
        <Tabs tabs={TABS} value={revision} onChange={setRevision} size="sm" aria-label="Review tools" className="min-w-0 flex-1" />
      </div>
      <p className="truncate px-3 pb-1.5 text-[11px] text-ink-muted sm:px-6">{activa.detalle}</p>
    </section>
  )
}
