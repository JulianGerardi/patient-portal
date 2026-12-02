import { useRef, type KeyboardEvent } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerSection } from '@/components/ui/drawer'
import { RadioMark } from '@/components/ui/radio-mark'
import { usePreferencias, type Ajustes } from '@/data/preferencias'

type Opcion<V extends string> = { value: V; label: string; detalle: string; muestra: React.ReactNode }

/** Opción única con las flechas (patrón radiogroup de WAI-ARIA): cada fila es role="radio" con RadioMark. */
function Opciones<V extends string>({ label, value, onChange, opciones }: { label: string; value: V; onChange: (v: V) => void; opciones: Opcion<V>[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const teclas = (e: KeyboardEvent) => {
    const paso = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!paso) return
    e.preventDefault()
    const i = (opciones.findIndex((o) => o.value === value) + paso + opciones.length) % opciones.length
    onChange(opciones[i].value)
    ref.current?.querySelectorAll<HTMLElement>('[role=radio]')[i]?.focus()
  }
  return (
    <div ref={ref} role="radiogroup" aria-label={label} onKeyDown={teclas} className="grid gap-2 sm:grid-cols-2">
      {opciones.map((o) => {
        const on = o.value === value
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} onClick={() => onChange(o.value)}
            className={cn('flex items-start gap-3 rounded-lg border bg-surface p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue',
              on ? 'border-dash-blue ring-1 ring-dash-blue' : 'border-line hover:bg-surface-muted')}>
            <RadioMark on={on} className="mt-0.5" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-ink">{o.label}</span>
              <span className="text-[12px] text-ink-muted">{o.detalle}</span>
            </span>
            <span aria-hidden className="shrink-0">{o.muestra}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Display settings del menú del avatar: tamaño de texto, contraste e idioma; quedan guardados (portal.md, "WCAG"). */
export function AjustesPantalla({ onClose }: { onClose: () => void }) {
  const { ajustes, setAjuste } = usePreferencias()
  const set = <K extends keyof Ajustes>(k: K) => (v: Ajustes[K]) => setAjuste(k, v)
  return (
    <Drawer open onClose={onClose} title="Display settings" description="Text size, contrast and language. Changes apply right away and are saved on this device."
      footer={<Button onClick={onClose}><Check /> Done</Button>}>
      <div className="flex flex-col gap-7">
        <DrawerSection title="Text size" description="You can also zoom in with your browser or your phone's text size.">
          <Opciones label="Text size" value={ajustes.texto} onChange={set('texto')} opciones={[
            { value: 'normal', label: 'Default', detalle: 'The standard size.', muestra: <span className="text-[14px] font-semibold text-ink">Aa</span> },
            { value: 'grande', label: 'Large', detalle: 'Bigger text and buttons, more space between lines.', muestra: <span className="text-[22px] leading-none font-semibold text-ink">Aa</span> },
          ]} />
        </DrawerSection>
        <DrawerSection title="Contrast" description="If your phone or computer has Increase contrast on, the portal uses high contrast on its own.">
          <Opciones label="Contrast" value={ajustes.contraste} onChange={set('contraste')} opciones={[
            { value: 'auto', label: 'Match my device', detalle: 'Follows your system setting.', muestra: <span className="flex size-7 items-center justify-center rounded-md border border-line bg-surface-muted text-[12px] font-semibold text-ink-muted">Aa</span> },
            { value: 'alto', label: 'High contrast', detalle: 'Darker text, solid borders and underlined links.', muestra: <span className="flex size-7 items-center justify-center rounded-md border-2 border-[#0a0a0a] bg-white text-[12px] font-bold text-[#0a0a0a]">Aa</span> },
          ]} />
        </DrawerSection>
        <DrawerSection title="Language">
          <div data-no-traducir>
          <Opciones label="Language" value={ajustes.idioma} onChange={set('idioma')} opciones={[
            { value: 'en', label: 'English', detalle: 'The portal in English.', muestra: <span className="text-[11px] font-semibold text-ink-muted">EN</span> },
            { value: 'es', label: 'Español', detalle: 'El portal en español.', muestra: <span className="text-[11px] font-semibold text-ink-muted">ES</span> },
          ]} />
          </div>
        </DrawerSection>
      </div>
    </Drawer>
  )
}
