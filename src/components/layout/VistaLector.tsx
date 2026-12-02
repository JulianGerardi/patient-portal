import { useEffect, useState } from 'react'
import { Volume2 } from 'lucide-react'

/* Propuesta 4 (portal.md, "WCAG"): lo que oye un lector de pantalla, dibujado sobre el portal. */
type Marca = { k: string; tipo: 'region' | 'titulo' | 'orden'; r: DOMRect; texto: string }

const REGIONES = 'header, nav, main, aside, footer, section[aria-label], [role=region], [role=dialog], [role=alertdialog], form[aria-label]'
const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const FUERA = '[data-propuestas], [data-vista-lector]'

const texto = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

function nombre(el: Element): string {
  const por = el.getAttribute('aria-labelledby')
  if (por) return texto(por.split(' ').map((id) => document.getElementById(id)?.textContent).join(' '))
  const aria = el.getAttribute('aria-label')
  if (aria) return texto(aria)
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    const l = (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest('label')
    if (l) return texto(l.textContent)
    return texto(el.getAttribute('placeholder') || el.title)
  }
  return texto(el.textContent) || texto(el.getAttribute('title')) || texto(el.querySelector('img')?.alt)
}

function rol(el: Element): string {
  const r = el.getAttribute('role')
  if (r) return r === 'heading' ? `heading level ${el.getAttribute('aria-level') ?? 2}` : r
  const t = el.tagName.toLowerCase()
  if (/^h[1-6]$/.test(t)) return `heading level ${t[1]}`
  if (t === 'a') return 'link'
  if (t === 'input') { const ty = (el as HTMLInputElement).type; return ty === 'checkbox' ? 'checkbox' : ty === 'radio' ? 'radio' : 'edit text' }
  if (t === 'textarea') return 'edit text'
  if (t === 'select') return 'combo box'
  return { header: 'banner', nav: 'navigation', main: 'main', aside: 'complementary', footer: 'contentinfo', section: 'region', form: 'form' }[t] ?? t
}

function estado(el: Element): string {
  const e: string[] = []
  const a = (n: string) => el.getAttribute(n)
  if (a('aria-expanded')) e.push(a('aria-expanded') === 'true' ? 'expanded' : 'collapsed')
  if (a('aria-pressed') === 'true' || a('aria-selected') === 'true' || a('aria-checked') === 'true' || (el as HTMLInputElement).checked) e.push('selected')
  if (a('aria-current') && a('aria-current') !== 'false') e.push('current page')
  if (a('aria-haspopup')) e.push('has popup')
  if ((el as HTMLInputElement).required || a('aria-required') === 'true') e.push('required')
  return e.join(', ')
}

/** Lo que diría el lector al llegar al elemento: rol, nombre y estado. */
export const anuncio = (el: Element) => [rol(el), nombre(el), estado(el)].filter(Boolean).join(', ')

/* header y footer son landmark sólo si no están dentro de una sección (como lo lee el lector). */
const esRegion = (el: Element) => !/^(HEADER|FOOTER)$/.test(el.tagName) || !el.parentElement?.closest('article, aside, main, nav, section')

const visible = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight

function medir(): Marca[] {
  const m: Marca[] = []
  document.querySelectorAll(REGIONES).forEach((el, i) => {
    if (el.closest(FUERA) || !esRegion(el)) return
    const r = el.getBoundingClientRect()
    if (visible(r)) m.push({ k: `r${i}`, tipo: 'region', r, texto: [rol(el), el.getAttribute('aria-label') ?? ''].filter(Boolean).join(' · ') })
  })
  document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role=heading]').forEach((el, i) => {
    if (el.closest(FUERA)) return
    const r = el.getBoundingClientRect()
    if (visible(r)) m.push({ k: `h${i}`, tipo: 'titulo', r, texto: el.getAttribute('role') ? `H${el.getAttribute('aria-level') ?? 2}` : el.tagName })
  })
  let n = 0
  document.querySelectorAll(ENFOCABLES).forEach((el) => {
    if (el.closest(FUERA) || el.closest('[inert], [aria-hidden=true]')) return
    const r = el.getBoundingClientRect()
    if (r.width === 0 && r.height === 0) return
    n++
    if (visible(r)) m.push({ k: `f${n}`, tipo: 'orden', r, texto: String(n) })
  })
  return m
}

export function VistaLector() {
  const [marcas, setMarcas] = useState<Marca[]>([])
  const [dice, setDice] = useState('')

  useEffect(() => {
    let pedido = 0
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(() => { pedido = 0; setMarcas(medir()) }) }
    pedir()
    /* Fuentes, animaciones y cambios de tamaño mueven todo sin mutar el DOM: se vuelve a medir cada medio segundo. */
    const reloj = window.setInterval(pedir, 500)
    const mo = new MutationObserver((ms) => { if (ms.some((x) => !(x.target as Element).closest?.('[data-vista-lector]'))) pedir() })
    mo.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'aria-expanded', 'hidden'] })
    const foco = (e: FocusEvent) => { const t = e.target as Element; if (!t.closest(FUERA)) setDice(anuncio(t)) }
    addEventListener('scroll', pedir, true)
    addEventListener('resize', pedir)
    document.addEventListener('focusin', foco)
    return () => { cancelAnimationFrame(pedido); clearInterval(reloj); mo.disconnect(); removeEventListener('scroll', pedir, true); removeEventListener('resize', pedir); document.removeEventListener('focusin', foco) }
  }, [])

  return (
    <div data-vista-lector aria-hidden className="pointer-events-none fixed inset-0 z-[55] text-[10px] leading-none font-semibold">
      {marcas.map((m) => m.tipo === 'region' ? (
        <div key={m.k} className="absolute rounded-md border-2 border-dashed border-[#7c3aed]" style={{ left: m.r.left, top: m.r.top, width: m.r.width, height: m.r.height }}>
          <span className="absolute top-0 left-0 rounded-br bg-[#7c3aed] px-1.5 py-1 text-white">{m.texto}</span>
        </div>
      ) : m.tipo === 'titulo' ? (
        <span key={m.k} className="absolute -translate-x-[calc(100%+4px)] rounded bg-[#c2410c] px-1 py-1 text-white max-sm:translate-x-0 max-sm:-translate-y-full"
          style={{ left: Math.max(m.r.left, 26), top: m.r.top + m.r.height / 2 - 8 }}>{m.texto}</span>
      ) : (
        <span key={m.k} className="absolute flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#0f172a] text-[9px] text-white ring-2 ring-white"
          style={{ left: m.r.left, top: m.r.top }}>{m.texto}</span>
      ))}
      <div className="absolute inset-x-3 bottom-3 mx-auto flex max-w-xl sm:right-36 items-center gap-2.5 rounded-xl bg-[#0f172a] px-4 py-3 text-[13px] font-medium text-white shadow-floating">
        <Volume2 className="size-4 shrink-0 text-[#fde047]" />
        <span className="min-w-0 truncate">{dice ? `“${dice}”` : 'Press Tab to move through the page and hear each control.'}</span>
      </div>
      <div className="absolute right-3 bottom-3 flex flex-col gap-1 rounded-lg bg-surface/95 p-2 text-ink shadow-floating max-sm:hidden">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-sm border-2 border-dashed border-[#7c3aed]" /> Landmark</span>
        <span className="flex items-center gap-1.5"><span className="rounded bg-[#c2410c] px-1 py-0.5 text-white">H2</span> Heading</span>
        <span className="flex items-center gap-1.5"><span className="flex size-3.5 items-center justify-center rounded-full bg-[#0f172a] text-[8px] text-white">1</span> Tab order</span>
      </div>
    </div>
  )
}
