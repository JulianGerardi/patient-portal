import { useEffect, useSyncExternalStore } from 'react'
import { Traductor } from './Traductor'
import { usePreferencias } from '@/data/preferencias'

const CONTRASTE = '(prefers-contrast: more)'
const suscribir = (cb: () => void) => { const m = matchMedia(CONTRASTE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb) }

/** Aplica lo que pidió el paciente (o el dispositivo) a todo el portal, también al login (portal.md, "WCAG"). */
export function Preferencias() {
  const { ajustes } = usePreferencias()
  const dispositivoAlto = useSyncExternalStore(suscribir, () => matchMedia(CONTRASTE).matches)
  const alto = ajustes.contraste === 'alto' || dispositivoAlto
  const grande = ajustes.texto === 'grande'
  useEffect(() => {
    const raiz = document.documentElement
    raiz.toggleAttribute('data-alto-contraste', alto)
    raiz.toggleAttribute('data-texto-grande', grande)
  }, [alto, grande])
  return (
<Traductor activo={ajustes.idioma === 'es'} />
  )
}
