import { useEffect } from 'react'
import { enEspanol } from '@/lib/espanol'

const ATRIBUTOS = ['placeholder', 'aria-label', 'title'] as const

/** El portal en español (portal.md, "WCAG"): mientras está prendido, pasa al español lo que se ve (textos y atributos) y al apagarlo deja todo como estaba. */
export function Traductor({ activo }: { activo: boolean }) {
  useEffect(() => {
    if (!activo) return
    const puestos = new Map<Node, { original: string; es: string }>()
    const attrs = new Map<Element, Record<string, { original: string; es: string }>>()
    const excluido = (n: Node) => !!(n.nodeType === 1 ? (n as Element) : n.parentElement)?.closest('[data-no-traducir], script, style')

    const texto = (n: Text) => {
      if (excluido(n)) return
      const v = n.nodeValue ?? ''
      if (puestos.get(n)?.es === v) return
      const es = enEspanol(v)
      if (es !== null && es !== v) { puestos.set(n, { original: v, es }); n.nodeValue = es }
    }
    const atributos = (el: Element) => {
      if (excluido(el)) return
      for (const a of ATRIBUTOS) {
        const v = el.getAttribute(a)
        if (!v || attrs.get(el)?.[a]?.es === v) continue
        const es = enEspanol(v)
        if (es !== null && es !== v) { attrs.set(el, { ...attrs.get(el), [a]: { original: v, es } }); el.setAttribute(a, es) }
      }
    }
    const recorrer = (raiz: Node) => {
      if (raiz.nodeType === 3) return texto(raiz as Text)
      if (raiz.nodeType !== 1) return
      atributos(raiz as Element)
      const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
      for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? texto(n as Text) : atributos(n as Element)
    }

    recorrer(document.body)
    const mo = new MutationObserver((ms) => ms.forEach((m) => {
      if (m.type === 'characterData') texto(m.target as Text)
      else if (m.type === 'attributes') atributos(m.target as Element)
      else m.addedNodes.forEach(recorrer)
    }))
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATRIBUTOS] })
    document.documentElement.lang = 'es'
    return () => {
      mo.disconnect()
      puestos.forEach((p, n) => { if (n.nodeValue === p.es) n.nodeValue = p.original })
      attrs.forEach((r, el) => Object.entries(r).forEach(([a, p]) => { if (el.getAttribute(a) === p.es) el.setAttribute(a, p.original) }))
      document.documentElement.lang = 'en'
    }
  }, [activo])
  return null
}
