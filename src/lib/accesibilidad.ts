import { useEffect, useState } from 'react'

/* Panel Accessibility (botón del Topbar y del login): ajustes de quien usa la app. Se guardan en el navegador hasta que
   haya backend y se aplican con clases en <html>; los estilos están en src/index.css ("Panel Accessibility").
   Ver design-reference/portal.md (4g). */
export type TamanoTexto = 'Default' | 'Large' | 'Extra large'
export type Ajustes = { lector: boolean; contraste: boolean; gris: boolean; quieto: boolean; subrayado: boolean; texto: TamanoTexto }

export const ESCALAS: Record<TamanoTexto, number> = { Default: 1, Large: 1.15, 'Extra large': 1.3 }

const CLAVE = 'preferences:accessibility'
const EVENTO = 'accesibilidad-cambio'
const pide = (consulta: string) => typeof window !== 'undefined' && !!window.matchMedia?.(consulta).matches

/* Sin elegir nada, el contraste sigue al dispositivo ("Aumentar contraste"). */
const deFabrica = (): Ajustes => ({ lector: false, contraste: pide('(prefers-contrast: more)'), gris: false, quieto: false, subrayado: false, texto: 'Default' })

let actual: Ajustes | null = null

export function leerAjustes(): Ajustes {
  if (actual) return actual
  let guardado: Partial<Ajustes> = {}
  try { guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') } catch { /* sin almacenamiento, vale lo de fábrica */ }
  actual = { ...deFabrica(), ...guardado }
  if (!(actual.texto in ESCALAS)) actual.texto = 'Default'
  return actual
}

export function aplicarAjustes(a: Ajustes = leerAjustes()) {
  const raiz = document.documentElement
  raiz.classList.toggle('contraste', a.contraste)
  raiz.classList.toggle('gris', a.gris)
  raiz.classList.toggle('sin-movimiento', a.quieto)
  raiz.classList.toggle('subrayar-links', a.subrayado)
  raiz.classList.toggle('letra-grande', a.texto !== 'Default')
  if (a.texto === 'Default') raiz.style.removeProperty('--escala-texto')
  else raiz.style.setProperty('--escala-texto', String(ESCALAS[a.texto]))
  prenderLector(a.lector && puedeLeer())
}

export function guardarAjustes(cambio: Partial<Ajustes>) {
  actual = { ...leerAjustes(), ...cambio }
  try { localStorage.setItem(CLAVE, JSON.stringify(actual)) } catch { /* vale para esta visita */ }
  aplicarAjustes(actual)
  window.dispatchEvent(new Event(EVENTO))
}

export function restablecerAjustes() {
  try { localStorage.removeItem(CLAVE) } catch { /* nada que borrar */ }
  actual = deFabrica()
  aplicarAjustes(actual)
  window.dispatchEvent(new Event(EVENTO))
}

export const hayAjustes = (a: Ajustes) => JSON.stringify(a) !== JSON.stringify(deFabrica())

export function useAjustes() {
  const [ajustes, setAjustes] = useState<Ajustes>(leerAjustes)
  useEffect(() => {
    const sync = () => setAjustes(leerAjustes())
    window.addEventListener(EVENTO, sync)
    return () => window.removeEventListener(EVENTO, sync)
  }, [])
  return ajustes
}

/* Menos movimiento: lo pide el dispositivo o el panel. Lo consultan las animaciones hechas en JS. */
export const sinMovimiento = () => pide('(prefers-reduced-motion: reduce)') || leerAjustes().quieto

/* ── Text reader: lee en voz alta lo que se señala, se enfoca o se toca (Web Speech API) ── */
export const puedeLeer = () => typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

const CONTROL = 'button, a[href], input, textarea, select, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio], [role=option], [role=checkbox], [role=radio], [role=switch]'

/* El control que envuelve al elemento o, si no hay, el primero hacia arriba con texto propio. */
function queLeer(desde: Element | null): Element | null {
  const control = desde?.closest(CONTROL)
  if (control) return control
  for (let el = desde, i = 0; el && el !== document.body && i < 4; el = el.parentElement, i++) {
    if ([...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())) return el
  }
  return null
}

function textoDe(el: Element): string {
  const campo = el as HTMLInputElement
  const esCampo = el.matches('input, textarea, select')
  const nombre = el.getAttribute('aria-label')
    || (esCampo ? [...(campo.labels ?? [])].map((l) => l.innerText).join(' ') || campo.placeholder : (el as HTMLElement).innerText)
    || el.getAttribute('title') || ''
  const marcado = el.getAttribute('aria-checked') ?? el.getAttribute('aria-pressed')
  const estado = marcado === 'true' ? ', on' : marcado === 'false' ? ', off' : ''
  const valor = esCampo && campo.type !== 'password' && campo.value ? `, ${campo.value}` : ''
  return `${nombre}${valor}${estado}`.replace(/\s+/g, ' ').trim().slice(0, 400)
}

/* Voz femenina más clara del dispositivo: primero las neurales/premium, después las comunes (portal.md §4g). */
const MUJERES = /\b(Ava|Allison|Samantha|Zoe|Susan|Joelle|Nicky|Karen|Moira|Tessa|Serena|Fiona|Victoria|Aria|Jenny|Michelle|Emma|Libby|Sonia|Natasha|Zira|Hazel|Google US English|Female)\b/i
const calidad = (v: SpeechSynthesisVoice) =>
  /Natural|Neural|Premium/i.test(v.name) ? 3 : /Enhanced|Mejorad/i.test(v.name) ? 2 : /^Google/.test(v.name) ? 1 : 0

function vozClara(lang: string): SpeechSynthesisVoice | undefined {
  const idioma = lang.slice(0, 2).toLowerCase()
  const candidatas = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(idioma) && MUJERES.test(v.name))
  return candidatas.sort((a, b) => calidad(b) - calidad(a) || Number(b.lang === 'en-US') - Number(a.lang === 'en-US'))[0]
}

let leyendo: Element | null = null
let espera = 0
let arranque = 0

function leer(desde: Element | null) {
  const el = queLeer(desde)
  if (!el || el === leyendo) return
  const texto = textoDe(el)
  if (!texto) return
  callar()
  leyendo = el
  el.setAttribute('data-leyendo', '')
  const frase = new SpeechSynthesisUtterance(texto)
  frase.lang = document.documentElement.lang || 'en-US'
  const voz = vozClara(frase.lang)
  if (voz) { frase.voice = voz; frase.lang = voz.lang }
  frase.rate = 0.85
  frase.onend = frase.onerror = () => { if (leyendo === el) callar() }
  // Pausa corta tras cancel(): si no, Chrome se come el comienzo de la frase.
  arranque = window.setTimeout(() => { if (leyendo === el) window.speechSynthesis.speak(frase) }, 120)
}

function callar() {
  window.clearTimeout(espera)
  window.clearTimeout(arranque)
  leyendo?.removeAttribute('data-leyendo')
  leyendo = null
  window.speechSynthesis.cancel()
}

const alEnfocar = (e: FocusEvent) => leer(e.target as Element)
/* Con mouse espera a que el puntero se quede; con el dedo lee lo que se toca (y el toque sigue haciendo lo suyo). */
const alSenalar = (e: PointerEvent) => {
  window.clearTimeout(espera)
  if (e.pointerType === 'mouse') espera = window.setTimeout(() => leer(e.target as Element), 350)
}
const alTocar = (e: PointerEvent) => { if (e.pointerType !== 'mouse') leer(e.target as Element) }

let lectorPrendido = false
function prenderLector(on: boolean) {
  if (on === lectorPrendido) return
  lectorPrendido = on
  const escuchar = on ? document.addEventListener : document.removeEventListener
  escuchar.call(document, 'focusin', alEnfocar as EventListener)
  escuchar.call(document, 'pointerover', alSenalar as EventListener)
  escuchar.call(document, 'pointerdown', alTocar as EventListener)
  if (on) window.speechSynthesis.getVoices() // Chrome carga las voces recién al pedirlas
  if (!on && puedeLeer()) callar()
}
