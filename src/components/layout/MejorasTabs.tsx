import { useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { Tabs } from '@/components/ui/tabs'
import { Traductor } from './Traductor'
import { MEJORAS, useMejora, useVista, type Vista } from '@/data/mejoras'

const TABS: { value: Vista; label: string }[] = [
  { value: 'actual', label: 'Current' },
  ...MEJORAS.map((m) => ({ value: m.id as Vista, label: `${m.id} · ${m.tab}` })),
  { value: 'todas', label: 'All' },
]

/** La tira de arriba para ver cada mejora del research (portal.md, "Research"): fija sobre todo, también sobre el visor. */
export function MejorasTabs() {
  const { vista, setVista, espanol } = useVista()
  const traducir = useMejora('H') && espanol
  const navigate = useNavigate()
  const ref = useRef<HTMLDivElement>(null)
  const grande = useMejora('C')
  const activa = MEJORAS.find((m) => m.id === vista)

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
    document.documentElement.toggleAttribute('data-texto-grande', grande)
  }, [grande])
  /* En el celular la tira no entra: la pestaña elegida se trae a la vista. */
  useEffect(() => {
    ref.current?.querySelector('[aria-selected="true"], [aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [vista])

  const elegir = (v: Vista) => {
    setVista(v)
    const m = MEJORAS.find((x) => x.id === v)
    if (m) navigate(m.ruta)
  }

  return (
    <>
    <Traductor activo={traducir} />
    <div ref={ref} data-no-traducir className="fixed inset-x-0 top-0 z-[60] border-b border-line bg-surface-muted/95 backdrop-blur">
      <div className="flex items-center gap-3 px-3 py-1.5 sm:px-6">
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase max-sm:hidden">
          <Sparkles className="size-3.5 text-dash-blue" /> Research preview
        </span>
        <Tabs tabs={TABS} value={vista} onChange={elegir} size="sm" aria-label="Improvements" className="min-w-0 flex-1" />
      </div>
      {(activa || vista === 'todas') && (
        <p className="truncate px-3 pb-1.5 text-[11px] text-ink-muted sm:px-6">
          {activa ? activa.detalle : 'All eight improvements on at once.'}
        </p>
      )}
    </div>
    </>
  )
}
