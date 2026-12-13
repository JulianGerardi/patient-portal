import * as React from "react"
import { cn } from "@/lib/utils"
import { ConMotivo } from "@/components/ui/tooltip"
import { Switch as SwitchPrimitive } from "radix-ui"

/* Switch: prende o apaga algo que tiene efecto enseguida (un template de
   consentimiento activo o no). Ver Components / Forms and input / Switch.

   Por qué así:
   - Switch y no casilla cuando el cambio se aplica al instante; la casilla
     es para elegir opciones que se guardan después con Save.
   - Siempre con un nombre al lado o un aria-label: el switch solo no dice
     qué prende.
   - Deshabilitado al 50% y con cursor de "no permitido"; inválido con borde
     rojo (aria-invalid).
   - El único switch de la app: 36×20 (sm 28×16), azul prendido y gris apagado; los que había a mano se pasaron acá
     (README, "Globos y hovers", 2026-11-28). */

function Switch({
  className,
  size = "default",
  motivo,
  disabled,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
  /** Por qué no se puede cambiar (sin permiso, un registro System): lo apaga y lo dice en un tooltip. */
  motivo?: string
}) {
  return (
    <ConMotivo motivo={motivo} side="left">
    <SwitchPrimitive.Root
      disabled={disabled || !!motivo}
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center rounded-full border-2 border-transparent transition-colors outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue aria-invalid:border-field-error data-[size=default]:h-5 data-[size=default]:w-9 data-[size=sm]:h-4 data-[size=sm]:w-7 data-checked:bg-dash-blue data-unchecked:bg-line-strong data-disabled:cursor-not-allowed data-disabled:opacity-40",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block rounded-full bg-surface ring-0 transition-[translate,width] duration-(--duracion-media) ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 group-data-[size=default]/switch:data-checked:translate-x-4 group-data-[size=sm]/switch:data-checked:translate-x-3 data-unchecked:translate-x-0 group-data-[size=default]/switch:group-active/switch:w-5 group-data-[size=sm]/switch:group-active/switch:w-4 group-data-[size=default]/switch:group-active/switch:data-checked:translate-x-3 group-data-[size=sm]/switch:group-active/switch:data-checked:translate-x-2"
      />
    </SwitchPrimitive.Root>
    </ConMotivo>
  )
}

export { Switch }
