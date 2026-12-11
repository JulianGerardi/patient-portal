import { Toaster as Sonner, toast } from 'sonner'
import { Check, X, TriangleAlert, Info } from 'lucide-react'
import { cn } from '@/lib/utils'

/* Toast del sistema: pastilla blanca, icono circular a la izquierda, texto y
   una X para cerrar. Se usa para confirmar o rechazar cada acción. */

export function Toaster() {
  return (
    <Sonner
      position="bottom-left"
      duration={3200}
      /* unstyled y sin clases en el wrapper: cada toast se dibuja con
         toast.custom, así que si sonner también pinta queda doble fondo. */
      toastOptions={{ unstyled: true, classNames: { toast: 'w-[360px] max-w-full' } }}
      /* Portal: en el celular, arriba de la barra de abajo (portal.md, "Celular (2)"). */
      mobileOffset={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))', left: 12, right: 12 }}
    />
  )
}

/* El ícono entra con un pequeño salto, como el tilde de un paso completo (paso-check). */
const SALTO = 'motion-safe:[&>svg]:animate-[paso-check_var(--duracion-lenta)_cubic-bezier(0.34,1.56,0.64,1)_both]'
const ICONO = {
  ok: <span className={cn(SALTO, 'flex size-5 shrink-0 items-center justify-center rounded-full bg-dash-ok-fg')}><Check className="size-3 text-white" strokeWidth={3} /></span>,
  error: <span className={cn(SALTO, 'flex size-5 shrink-0 items-center justify-center rounded-full bg-dash-bad-fg')}><X className="size-3 text-white" strokeWidth={3} /></span>,
  warn: <span className={cn(SALTO, 'flex size-5 shrink-0 items-center justify-center rounded-full bg-warn-fg')}><TriangleAlert className="size-3 text-white" strokeWidth={3} /></span>,
  info: <span className={cn(SALTO, 'bg-dash-blue flex size-5 shrink-0 items-center justify-center rounded-full')}><Info className="size-3 text-white" strokeWidth={3} /></span>,
}

/* Acción opcional: cuando el resultado deja algo por ver en otra pantalla,
   el toast ofrece ir, en vez de llevar al usuario sin preguntarle. */
export type AccionToast = { label: string; onClick: () => void }

/* Con título, el texto explica la regla que frenó la acción y la acción baja debajo del texto
   ("Procedure cannot be updated", clinical-mode.md 2026-10-17). */
export type MensajeToast = string | { titulo: string; texto: string }

const DURA_CON_ACCION = 9000

/** El dibujo del toast, sin sonner: lo usa `aviso` y lo muestra quieto el panel del login (login.md). */
export function TarjetaAviso({ tipo, mensaje, accion, onCerrar }: {
  tipo: keyof typeof ICONO
  mensaje: MensajeToast
  accion?: AccionToast
  onCerrar?: () => void
}) {
  const conTitulo = typeof mensaje !== 'string'
  const boton = accion && (
    <button
      onClick={accion.onClick}
      className={cn('text-dash-blue shrink-0 text-[13px] font-semibold whitespace-nowrap hover:underline', conTitulo && 'mt-1.5 self-start')}
    >
      {accion.label}
    </button>
  )
  return (
    <div className={cn('relative flex w-[360px] max-w-full gap-3 overflow-hidden rounded-xl border border-line bg-surface px-4 py-3 shadow-[0_8px_24px_rgb(0_0_0/0.12)]', conTitulo ? 'items-start' : 'items-center')}>
      {/* Con acción (Undo, ir a…), una barra cuenta el tiempo que queda; se frena con el mouse encima, como el toast. */}
      {accion && (
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-dash-blue/40 motion-safe:animate-[tiempo-toast_9000ms_linear_forwards] [ol:hover_&]:[animation-play-state:paused]" />
      )}
      {ICONO[tipo]}
      {conTitulo ? (
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-[13px] font-semibold text-ink">{mensaje.titulo}</span>
          <span className="mt-0.5 text-[13px] leading-snug text-ink-soft">{mensaje.texto}</span>
          {boton}
        </span>
      ) : (
        <>
          <span className="min-w-0 flex-1 text-[13px] text-ink">{mensaje}</span>
          {boton}
        </>
      )}
      <button onClick={onCerrar} aria-label="Close" className="shrink-0 text-ink-muted hover:text-ink">
        <X className="size-4" />
      </button>
    </div>
  )
}

function mostrar(tipo: keyof typeof ICONO, mensaje: MensajeToast, accion?: AccionToast) {
  toast.custom(
    (t) => (
      <TarjetaAviso
        tipo={tipo} mensaje={mensaje} onCerrar={() => toast.dismiss(t)}
        accion={accion && { label: accion.label, onClick: () => { accion.onClick(); toast.dismiss(t) } }}
      />
    ),
    /* Con acción dura más: hay que darle tiempo al usuario a decidir. */
    accion ? { duration: DURA_CON_ACCION } : undefined,
  )
}

export const aviso = {
  ok: (m: MensajeToast, a?: AccionToast) => mostrar('ok', m, a),
  error: (m: MensajeToast, a?: AccionToast) => mostrar('error', m, a),
  warn: (m: MensajeToast, a?: AccionToast) => mostrar('warn', m, a),
  info: (m: MensajeToast, a?: AccionToast) => mostrar('info', m, a),
}
