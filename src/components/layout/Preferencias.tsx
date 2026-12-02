import { useEffect, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { Traductor } from './Traductor'
import { VistaLector } from './VistaLector'
import { usePreferencias } from '@/data/preferencias'

const CONTRASTE = '(prefers-contrast: more)'
const suscribir = (cb: () => void) => { const m = matchMedia(CONTRASTE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) }

/** Aplica lo que pidió el paciente (o el dispositivo) a todo el portal, también al login (portal.md, "WCAG"). */
export function Preferencias() {
  const { ajustes, revision } = usePreferencias()
  const dispositivoAlto = useSyncExternalStore(suscribir, () => matchMedia(CONTRASTE).matches)
  const alto = ajustes.contraste === 'alto' || dispositivoAlto || revision === 'contraste'
  const grande = ajustes.texto === 'grande' || revision === 'grande'
  useEffect(() => {
    const raiz = document.documentElement
    raiz.toggleAttribute('data-alto-contraste', alto)
    raiz.toggleAttribute('data-texto-grande', grande)
  }, [alto, grande])
  return (
    <>
      <Traductor activo={ajustes.idioma === 'es'} />
      {revision === 'lector' && <VistaLector />}
    </>
  )
}

/** EN / ES: en el topbar y en el login, siempre en el mismo lugar. */
export function SelectorIdioma({ className }: { className?: string }) {
  const { ajustes, setAjuste } = usePreferencias()
  return (
    <span data-no-traducir role="group" aria-label="Language" className={cn('flex h-8 items-center rounded-md border border-line p-0.5 text-[11px] font-semibold', className)}>
      {(['en', 'es'] as const).map((l) => (
        <button key={l} type="button" lang={l} aria-pressed={ajustes.idioma === l} aria-label={l === 'en' ? 'EN, English' : 'ES, Español'} onClick={() => setAjuste('idioma', l)}
          className={cn('h-full rounded px-2 uppercase transition-colors focus-visible:outline-2 focus-visible:outline-dash-blue', ajustes.idioma === l ? 'bg-dash-blue text-white' : 'text-ink-muted hover:text-ink')}>{l}</button>
      ))}
    </span>
  )
}
