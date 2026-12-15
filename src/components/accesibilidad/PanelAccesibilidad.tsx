import type { SVGProps } from 'react'
import { Blend, CirclePause, Contrast, Link2, Volume2, type LucideIcon } from 'lucide-react'
import { Drawer, DrawerSection } from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { RadioMark } from '@/components/ui/radio-mark'
import { aviso } from '@/components/ui/toaster'
import { cn } from '@/lib/utils'
import { CAJA_ICONO, TARJETA_INTERNA } from '@/lib/estilos'
import { moverConFlechas } from '@/lib/flechasRadio'
import { ESCALAS, guardarAjustes, hayAjustes, puedeLeer, restablecerAjustes, useAjustes, type Ajustes, type TamanoTexto } from '@/lib/accesibilidad'

/* Panel Accessibility: los ajustes se aplican al tocarlos, sin Save, como el tema de Preferences.
   Ver design-reference/portal.md (4g). */
/** El símbolo de acceso universal (la figura de brazos abiertos en un círculo), con el trazo de lucide: igual que red-clone (accesibilidad.md, regla 27). */
export function IconoAccesibilidad(props: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden {...props}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="6.75" r="0.75" fill="currentColor" />
      <path d="m7 10 5 1 5-1M12 11v3.5m-2.5 4 2.5-4 2.5 4" />
    </svg>
  )
}

type Clave = Exclude<keyof Ajustes, 'texto'>
const PANTALLA: { clave: Clave; titulo: string; detalle: string; Icono: LucideIcon }[] = [
  { clave: 'contraste', titulo: 'High contrast', detalle: 'Darker text and solid borders.', Icono: Contrast },
  { clave: 'gris', titulo: 'Grayscale', detalle: 'Shows the app without color.', Icono: Blend },
  { clave: 'subrayado', titulo: 'Underline links', detalle: 'Makes links easier to spot.', Icono: Link2 },
  { clave: 'quieto', titulo: 'Reduce motion', detalle: 'Turns off animations and transitions.', Icono: CirclePause },
]
const TAMANOS = Object.keys(ESCALAS) as TamanoTexto[]
const FOCO = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue'

/* Toda la fila es el switch, como Dark mode en el menú de cuenta; el Switch es sólo el dibujo. */
function Fila({ titulo, detalle, Icono, on, motivo, onChange }: { titulo: string; detalle: string; Icono: LucideIcon; on: boolean; motivo?: string; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button" role="switch" aria-checked={on} aria-disabled={!!motivo || undefined}
      onClick={() => !motivo && onChange(!on)}
      className={cn(TARJETA_INTERNA, FOCO, 'flex min-h-14 items-center gap-3 px-3 py-2.5 text-left transition-colors', motivo ? 'cursor-not-allowed' : 'hover:bg-surface-subtle')}
    >
      <span className={cn(CAJA_ICONO, 'size-8', motivo && 'opacity-60')}><Icono className="size-4" /></span>
      <span className={cn('flex min-w-0 flex-1 flex-col', motivo && 'opacity-60')}>
        <span className="text-[13px] font-semibold text-ink">{titulo}</span>
        <span className="text-[11px] leading-snug text-ink-muted">{motivo ?? detalle}</span>
      </span>
      <span inert className="flex"><Switch checked={on} disabled={!!motivo} tabIndex={-1} className="pointer-events-none" /></span>
    </button>
  )
}

export function PanelAccesibilidad({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ajustes = useAjustes()
  const cambiado = hayAjustes(ajustes)

  return (
    <Drawer
      open={open} onClose={onClose} title="Accessibility"
      description="Adjust how the app looks and reads. Changes apply right away."
      footer={
        <>
          <Button variant="secondary" disabled={!cambiado} onClick={() => { restablecerAjustes(); aviso.ok('Accessibility settings reset.') }}>Reset</Button>
          <Button onClick={onClose}>Done</Button>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <DrawerSection title="Text size">
          <div role="radiogroup" aria-label="Text size" onKeyDown={moverConFlechas} className="grid grid-cols-3 gap-3">
            {TAMANOS.map((t) => {
              const on = ajustes.texto === t
              return (
                <button
                  key={t} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1}
                  onClick={() => guardarAjustes({ texto: t })}
                  className={cn('flex flex-col gap-2 rounded-lg border bg-surface p-2 text-left transition-colors', FOCO, on ? 'border-dash-blue ring-1 ring-dash-blue' : 'border-line hover:border-line-strong')}
                >
                  {/* La muestra va a su tamaño real, no al de la escala elegida. */}
                  <span aria-hidden style={{ fontSize: Math.round(18 * ESCALAS[t]) }} className="flex h-12 items-center justify-center rounded-md bg-surface-muted leading-none font-semibold text-ink">Aa</span>
                  <span className="flex items-center gap-2 px-0.5 pb-0.5">
                    <RadioMark on={on} />
                    <span className="min-w-0 text-[12px] leading-tight font-semibold text-ink">{t}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </DrawerSection>

        <DrawerSection title="Display">
          <div className="flex flex-col gap-3">
            {PANTALLA.map((f) => <Fila key={f.clave} {...f} on={ajustes[f.clave]} onChange={(v) => guardarAjustes({ [f.clave]: v })} />)}
          </div>
        </DrawerSection>

        <DrawerSection title="Reading">
          <Fila
            titulo="Text reader" detalle="Reads aloud what you point at, focus or tap." Icono={Volume2}
            on={ajustes.lector && puedeLeer()} motivo={puedeLeer() ? undefined : 'Not available in this browser.'}
            onChange={(v) => guardarAjustes({ lector: v })}
          />
        </DrawerSection>
      </div>
    </Drawer>
  )
}
