import { useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Accessibility } from 'lucide-react'
import { Tabs } from '@/components/ui/tabs'
import { Traductor } from './Traductor'
import { VistaLector } from './VistaLector'
import { PROPUESTAS, useMejora, useVista, type Vista } from '@/data/mejoras'

const TABS: { value: Vista; label: string }[] = [
  { value: 'actual', label: 'Current' },
  ...PROPUESTAS.map((p) => ({ value: p.id as Vista, label: `${p.n} · ${p.tab}` })),
  { value: 'todas', label: 'All' },
]

/** La tira de arriba para ver cada propuesta de accesibilidad (portal.md, "WCAG"): fija sobre todo, también sobre el visor. */
export function MejorasTabs() {
  const { vista, setVista, espanol } = useVista()
  const navigate = useNavigate()
  const ref = useRef<HTMLElement>(null)
  const contraste = useMejora('contraste'), grande = useMejora('grande'), lector = useMejora('lector')
  const traducir = useMejora('simple') && espanol
  const activa = PROPUESTAS.find((p) => p.id === vista)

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
    const raiz = document.documentElement
    raiz.toggleAttribute('data-alto-contraste', contraste)
    raiz.toggleAttribute('data-texto-grande', grande)
  }, [contraste, grande])
  /* En el celular la tira no entra: la pestaña elegida se trae a la vista. */
  useEffect(() => {
    ref.current?.querySelector('[aria-selected="true"], [aria-current="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [vista])

  const elegir = (v: Vista) => {
    setVista(v)
    const p = PROPUESTAS.find((x) => x.id === v)
    if (p) navigate(p.ruta)
  }

  return (
    <>
      <Traductor activo={traducir} />
      {lector && <VistaLector />}
      <section ref={ref} aria-label="Accessibility proposals" data-no-traducir data-propuestas className="fixed inset-x-0 top-0 z-[60] border-b border-line bg-surface-muted/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-1.5 sm:px-6">
          <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ink-muted uppercase max-sm:hidden">
            <Accessibility className="size-3.5 text-dash-blue" /> WCAG 2.2 proposals
          </span>
          <Tabs tabs={TABS} value={vista} onChange={elegir} size="sm" aria-label="Accessibility proposals" className="min-w-0 flex-1" />
        </div>
        <p className="truncate px-3 pb-1.5 text-[11px] text-ink-muted sm:px-6">
          {activa ? <><span className="font-semibold text-ink">SC {activa.criterios}</span> · {activa.detalle}</>
            : vista === 'todas' ? 'The four proposals on at once.'
            : 'The portal with the WCAG 2.2 AA fixes (contrast, names, table, page titles, skip link). Pick a proposal to compare.'}
        </p>
      </section>
    </>
  )
}
