import { useRef } from 'react'

/* Celular: la manija de una hoja que sube desde abajo (drawer, diálogo, filtro). Se arrastra para abajo y, pasados 80 px,
   cierra como Escape; si no, vuelve a su lugar (design-reference/portal.md, "Celular (3)"). */
export function AgarreHoja() {
  const inicio = useRef<number | null>(null)
  const hoja = (e: HTMLElement) => e.closest<HTMLElement>('[role=dialog],[role=alertdialog],[role=menu]')
  const soltar = (el: HTMLElement, cerrar: boolean) => {
    inicio.current = null
    const h = hoja(el)
    if (!h) return
    h.style.transition = 'transform 200ms ease-out'
    if (cerrar) h.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    else h.style.transform = ''
  }
  return (
    <div
      aria-hidden
      className="flex h-6 shrink-0 cursor-grab touch-none items-center justify-center md:hidden"
      onPointerDown={(e) => { inicio.current = e.clientY; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => {
        if (inicio.current === null) return
        const h = hoja(e.currentTarget)
        if (h) { h.style.transition = 'none'; h.style.transform = `translateY(${Math.max(0, e.clientY - inicio.current)}px)` }
      }}
      onPointerUp={(e) => inicio.current !== null && soltar(e.currentTarget, e.clientY - inicio.current > 80)}
      onPointerCancel={(e) => soltar(e.currentTarget, false)}
    >
      <span className="h-1 w-10 rounded-full bg-line-strong" />
    </div>
  )
}
