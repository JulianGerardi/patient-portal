import * as React from 'react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowLeft, ArrowRight, Check, X, XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { StepIndicator } from '@/components/ui/step-indicator'
import { AgarreHoja } from '@/components/ui/agarre-hoja'
import { sinMovimiento } from '@/lib/accesibilidad'

/* Drawer: el panel que entra desde la derecha, de alto completo. Desde 2026-10-06 es la forma de todo lo que se abre
   encima de una pantalla -formularios, detalles, editores-. La organización es la de Confidentally 2.0 (Julián: "la
   lógica, los steps y cómo está organizado copia del 2.0"); los colores, la tipografía y los componentes, los de esta
   plataforma. Las confirmaciones de una sola pregunta siguen siendo ConfirmDialog. Ver Components / Overlays / Drawer.

   Como en 2.0:
   - Título solo arriba, sin bajada (Julián, 2026-11-17): `description` queda para el lector de pantalla. Si hay varias
     partes, los pasos debajo, sin línea que los separe. Cada paso dice su nombre (General, Contact, Address…) en vez de
     "Step": así se sabe qué se está haciendo (Julián, 2026-10-06).
   - Contenido en una sola columna, con secciones de título suelto -sin caja ni borde- y campos de a dos por fila.
   - Pie con dos botones del mismo ancho: a la izquierda Cancel o Return, a la derecha Next Step o Save.
   - Un panel de apoyo (`aside`, el calendario de horarios de New Appointment) se despliega al costado del drawer.
   - Al editar algo que ya existe, las secciones van en pestañas (`tabs`) en vez de pasos: se entra directo a la que hace
     falta y un solo "Save changes" guarda todo (Edit Appointment; Julián, 2026-11-17).
   Radix Dialog por dentro: el foco queda adentro, Escape y la capa lo cierran. */

/* Bug: con poca altura de ventana, un paso con muchos campos (New Appointment, paso 1) quedaba cortado a mitad del
   último campo contra el pie, sin ningún aviso de que seguía con scroll (Julián, 2026-10-19). El resto de la app avisa
   con un degradé cuando hay más (ver ui/show-more); el drawer no tenía el suyo. */

/* 2xl: un paso con una tabla ancha (Post payment → Allocation), para que entre entera. */
const ANCHO = { md: 'max-w-[480px]', lg: 'max-w-[560px]', xl: 'max-w-[760px]', '2xl': 'max-w-[1000px]' } as const
export type DrawerSize = keyof typeof ANCHO

/* Dentro de un drawer las secciones no llevan caja (SectionCard la deja). */
const EnDrawer = React.createContext(false)
export const useEnDrawer = () => React.useContext(EnDrawer)

/* Hacia dónde se movió el paso: el contenido nuevo entra desde ese lado. */
const Sentido = React.createContext<1 | -1>(1)

export function Drawer({
  open, onClose, title, description, steps, step = 0, tabs, size = 'md', footer, footerClassName, aside, children, className,
}: {
  open: boolean
  onClose: () => void
  title: string
  /** Sólo para el lector de pantalla: el drawer no muestra bajada (2026-11-17). Sin esto, lo describe el título. */
  description?: string
  /** Los nombres de los pasos, si el formulario tiene varias partes. */
  steps?: readonly string[]
  /** Paso actual, desde 0. */
  step?: number
  /** Pestañas en lugar de los pasos, justo debajo del título: todas las secciones a un clic, sin orden (Edit Patient). */
  tabs?: React.ReactNode
  /** md 480 · lg 560 · xl 760, como los anchos de 2.0; 2xl 1000 para una tabla ancha. */
  size?: DrawerSize
  /** Las acciones del pie, lado a lado y del mismo ancho. */
  footer?: React.ReactNode
  footerClassName?: string
  /** Panel de apoyo que se despliega a la izquierda del drawer (en pantallas angostas va al pie del contenido). */
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}) {
  const conPasos = !!steps && steps.length > 1
  /* Casi todos se montan con `{abierto && <XDrawer />}`: para que la X, Escape o el clic afuera lo vean salir, primero se
     cierra acá y onClose llega cuando terminó la salida (220 ms, --duracion-salida-lenta). */
  const [saliendo, setSaliendo] = React.useState(false)
  React.useEffect(() => { if (!open) setSaliendo(false) }, [open])
  const salir = () => {
    if (sinMovimiento()) return onClose()
    setSaliendo(true)
    window.setTimeout(onClose, 220)
  }
  const anterior = React.useRef(step)
  const sentido: 1 | -1 = step < anterior.current ? -1 : 1
  React.useEffect(() => { anterior.current = step }, [step])

  /* Una sombra sobre el pie avisa que el paso sigue con scroll (no hay otra pista: el pie no se mueve). Un degradé como
     el de ui/show-more no sirve acá: tapaba el último campo entero contra el fondo blanco del drawer, dejándolo en
     blanco en vez de recortado (probado y descartado).
     Bug: con un `ref` de `useRef`, el efecto que arma el ResizeObserver corría con la ref todavía en null -el
     contenido del Dialog de Radix se monta en el DOM un tick después del primer render del Drawer- y nunca más se
     reintentaba: la sombra no aparecía nunca, con cualquier alto de ventana (Julián, 2026-10-20, ver
     design-reference/figma/modulos/scheduling.md). Con `useState` en vez de `useRef`, el callback ref dispara un
     render en cuanto el nodo real aparece y el efecto (que depende de ese estado) corre de nuevo. */
  const [scroll, setScroll] = React.useState<HTMLDivElement | null>(null)
  const [contenido, setContenido] = React.useState<HTMLDivElement | null>(null)
  const [masAbajo, setMasAbajo] = React.useState(false)
  const medir = React.useCallback(() => {
    if (scroll) setMasAbajo(scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight > 4)
  }, [scroll])
  React.useEffect(() => {
    medir()
    if (!contenido || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(medir)
    ro.observe(contenido)
    window.addEventListener('resize', medir)
    return () => { ro.disconnect(); window.removeEventListener('resize', medir) }
  }, [medir, contenido, open])

  return (
    <DialogPrimitive.Root open={open && !saliendo} onOpenChange={(v) => !v && !saliendo && salir()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/20 data-open:animate-in data-open:fade-in-0 data-open:duration-(--duracion-lenta) data-closed:animate-out data-closed:fade-out-0 data-closed:duration-(--duracion-salida-lenta)" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex max-w-full items-stretch outline-none motion-safe:data-open:animate-[drawer-in_var(--duracion-lenta)_var(--ease-fluido)] motion-safe:data-closed:animate-[drawer-out_var(--duracion-salida-lenta)_ease-in_forwards] max-md:inset-x-0 max-md:top-auto max-md:bottom-0 max-md:motion-safe:data-open:animate-[hoja-sube_var(--duracion-lenta)_var(--ease-fluido)] max-md:motion-safe:data-closed:animate-[hoja-baja_var(--duracion-salida-lenta)_ease-in_forwards]">
          {aside && (
            <div className="motion-safe:animate-[loc-in_var(--duracion-media)_var(--ease-fluido)] hidden w-[300px] shrink-0 flex-col overflow-y-auto border-r border-line bg-surface text-ink shadow-[-12px_0_32px_rgb(0_0_0/0.10)] lg:flex">
              {aside}
            </div>
          )}
          <div className={cn('flex h-full w-screen flex-col bg-surface text-ink shadow-[-12px_0_32px_rgb(0_0_0/0.14)]', ANCHO[size], 'max-md:h-auto max-md:max-h-[92svh] max-md:max-w-full max-md:rounded-t-2xl max-md:pb-[env(safe-area-inset-bottom)]', className)}>
            {/* Portal: en el celular sube desde abajo, con manija (portal.md, "Celular (3)"). */}
            <AgarreHoja />
            <div className="flex items-start justify-between gap-3 px-6 pt-6 max-md:pt-1">
              <div className="min-w-0">
                <DialogPrimitive.Title className="text-[18px] leading-tight font-bold text-ink">{title}</DialogPrimitive.Title>
                <DialogPrimitive.Description className="sr-only">
                  {description ?? title}
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close aria-label="Close" className="-mt-1 -mr-1 shrink-0 rounded-md p-1 text-ink hover:bg-surface-muted">
                <XIcon className="size-5" />
              </DialogPrimitive.Close>
            </div>
            {/* Cada paso con su nombre: el usuario ve qué está haciendo y qué le falta. */}
            {conPasos && <StepIndicator total={steps.length} current={step + 1} labels={steps} className="px-6 pt-6" />}
            {tabs && <div className="px-6 pt-5">{tabs}</div>}
            <Sentido.Provider value={sentido}>
            <EnDrawer.Provider value>
              <div ref={setScroll} onScroll={medir} className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                {/* Las secciones suben de a una detrás del panel (`desplegar`, index.css). */}
                <div ref={setContenido} className="desplegar">
                  {children}
                  {aside && <div className="mt-6 lg:hidden">{aside}</div>}
                </div>
              </div>
            </EnDrawer.Provider>
            </Sentido.Provider>
            {footer && (
              <div
                className={cn(
                  'flex items-center gap-3 border-t border-line-soft px-6 py-4 transition-shadow [&>button]:flex-1 [&>div]:flex-1',
                  masAbajo && 'shadow-[0_-6px_10px_-6px_rgb(0_0_0/0.15)]',
                  footerClassName,
                )}
              >
                {footer}
              </div>
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/* Una sección del drawer: título suelto y sus campos debajo, sin caja (como en 2.0). `description` es un dato de la
   sección (lo elegido, un aviso), no una bajada genérica: esas se sacaron el 2026-11-17. */
export function DrawerSection({ title, description, children, className }: { title: string; description?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn('flex flex-col gap-4', className)}>
      <div>
        <h3 className="text-[13px] font-bold text-ink">{title}</h3>
        {description && <p className="mt-0.5 text-[11px] leading-[1.5] text-ink-muted">{description}</p>}
      </div>
      {children}
    </section>
  )
}

/* Una parte de un drawer con pasos. La que no es la actual queda escondida y no se desmonta: lo escrito se conserva al
   ir y volver. Al mostrarse entra deslizándose desde el lado hacia el que se avanzó (Next desde la derecha, Return desde
   la izquierda), junto con el tilde y la línea verde del indicador. */
export function DrawerStep({ index, step, children, className }: { index: number; step: number; children: React.ReactNode; className?: string }) {
  const sentido = React.useContext(Sentido)
  return (
    <div
      hidden={index !== step}
      className={cn(
        'flex flex-col gap-6',
        sentido === 1 ? 'motion-safe:animate-[paso-entra_var(--duracion-lenta)_var(--ease-fluido)]' : 'motion-safe:animate-[paso-vuelve_var(--duracion-lenta)_var(--ease-fluido)]',
        className,
      )}
    >
      {children}
    </div>
  )
}

/* El pie de un drawer, como en 2.0: a la izquierda Cancel (primer paso) o Return; a la derecha Next Step o, en el
   último paso, Save. */
export function DrawerActions({
  step = 0, total = 1, onNext, onBack, onCancel, onSave, nextDisabled, saveDisabled, saveLabel = 'Save', cancelLabel = 'Cancel', nextLabel = 'Next step',
}: {
  step?: number
  total?: number
  onNext?: () => void
  onBack?: () => void
  onCancel: () => void
  onSave: () => void
  nextDisabled?: boolean
  saveDisabled?: boolean
  saveLabel?: string
  cancelLabel?: string
  /** El texto de "avanzar" cuando no es genérico: "Select descriptors" en New Condition de Extraoral/Intraoral. */
  nextLabel?: string
}) {
  const ultimo = step >= total - 1
  return (
    <>
      {step === 0 ? (
        <Button variant="secondary" onClick={onCancel}><X /> {cancelLabel}</Button>
      ) : (
        <Button variant="secondary" onClick={onBack}><ArrowLeft /> Return</Button>
      )}
      {ultimo ? (
        <Button disabled={saveDisabled} onClick={onSave}><Check /> {saveLabel}</Button>
      ) : (
        <Button disabled={nextDisabled} onClick={onNext}>{nextLabel} <ArrowRight /></Button>
      )}
    </>
  )
}
