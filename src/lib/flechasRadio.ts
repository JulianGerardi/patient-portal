import type { KeyboardEvent } from 'react'

/* Flechas para moverse entre las opciones de un radiogroup hecho con botones, como uno nativo (portal.md, 4g). */
export function moverConFlechas(e: KeyboardEvent<HTMLElement>) {
  const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]:not(:disabled)')]
  const i = radios.indexOf(document.activeElement as HTMLButtonElement)
  const paso = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
  if (i < 0 || !paso) return
  e.preventDefault()
  const sig = radios[(i + paso + radios.length) % radios.length]
  sig.focus()
  sig.click()
}
