import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { cn } from '@/lib/utils'

/* Fondo que se desliza entre los ítems de una lista en vez de prenderse y apagarse en cada uno (propuesta de
   microanimaciones, referencia fluidfunctionalism.com). */

export type Caja = { x: number; y: number; w: number; h: number }
export type Deslizable = { caja: Caja | null; visible: boolean; viaja: boolean }

const OCULTO: Deslizable = { caja: null, visible: false, viaja: false }

export function medir(cont: HTMLElement, el: HTMLElement): Caja {
  const c = cont.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return { x: r.left - c.left + cont.scrollLeft - cont.clientLeft, y: r.top - c.top + cont.scrollTop - cont.clientTop, w: r.width, h: r.height }
}

const igual = (a: Caja | null, b: Caja | null) => !!a && !!b && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h

/* Si estaba oculto aparece en su lugar (sin viajar desde el ítem anterior); si ya se veía, viaja. `viajar: false` cuando
   lo que cambió es el tamaño del contenedor (el menú lateral que se abre): acompaña cuadro a cuadro en vez de perseguirlo. */
function siguiente(prev: Deslizable, caja: Caja | null, viajar = true): Deslizable {
  if (!caja) return prev.visible ? { ...prev, visible: false, viaja: false } : prev
  if (prev.visible && igual(prev.caja, caja)) return prev
  return { caja, visible: true, viaja: prev.visible && viajar }
}

/** Sigue al ítem activo (`selector`, ej. `[aria-selected="true"]`); `clave` es lo que cambia la selección. */
export function useIndicador(ref: RefObject<HTMLElement | null>, selector: string, clave: unknown) {
  return useSeguirActivo(ref, selector, clave)[0]
}

function useSeguirActivo(ref: RefObject<HTMLElement | null>, selector: string, clave: unknown, inicial: Deslizable = OCULTO) {
  const [estado, setEstado] = useState<Deslizable>(inicial)
  useLayoutEffect(() => {
    const cont = ref.current
    if (!cont) return
    const actualizar = (viajar: boolean) => {
      const el = cont.querySelector<HTMLElement>(selector)
      setEstado((p) => siguiente(p, el ? medir(cont, el) : null, viajar))
    }
    actualizar(true)
    const ro = new ResizeObserver(() => actualizar(false))
    ro.observe(cont)
    for (const hijo of cont.children) ro.observe(hijo)
    return () => ro.disconnect()
  }, [ref, selector, clave])
  return [estado, setEstado] as const
}

/* Un menú que se vuelve a montar con cada ruta (el del paciente): al hacer clic se anota de dónde a dónde va el activo, y
   el menú nuevo hace ese viaje entero al aparecer (la página nueva se arma antes de que el viejo llegue a dibujar uno). */
export type Viaje = { desde: Caja; hasta: Caja; de?: string; t: number }
const viajes = new Map<string, Viaje>()
const ultimas = new Map<string, Caja>()

export function useIndicadorEntreRutas(ref: RefObject<HTMLElement | null>, selector: string, clave: unknown, memoria: string) {
  const [viaje] = useState(() => {
    const v = viajes.get(memoria)
    viajes.delete(memoria)
    return v && performance.now() - v.t < 1500 ? v : undefined
  })
  const caja0 = viaje?.hasta ?? ultimas.get(memoria)
  const [estado] = useSeguirActivo(ref, selector, clave, caja0 ? { caja: caja0, visible: true, viaja: false } : OCULTO)
  useEffect(() => { if (estado.caja) ultimas.set(memoria, estado.caja) }, [estado.caja, memoria])
  /** Al hacer clic en el ítem `el` (`de`: el activo que deja). */
  const ir = useCallback((el: HTMLElement, de?: string) => {
    const cont = ref.current
    const desde = ultimas.get(memoria)
    if (!cont || !desde) return
    const hasta = medir(cont, el)
    if (!igual(desde, hasta)) viajes.set(memoria, { desde, hasta, de, t: performance.now() })
  }, [ref, memoria])
  return { estado, ir, viaje }
}

/** Resalta el ítem más cercano al puntero sobre `eje`, así los huecos entre ítems no lo apagan; un clic en el hueco va al
    resaltado. `cercano: false` (filas pegadas, tablas con contenido desplegable): sólo el ítem bajo el puntero, sin clic en hueco. */
export function useHoverFluido(ref: RefObject<HTMLElement | null>, selector: string, eje: 'x' | 'y' = 'y', cercano = true) {
  const [estado, setEstado] = useState<Deslizable>(OCULTO)
  const resaltado = useRef<HTMLElement | null>(null)

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const cont = ref.current
    if (!cont || e.pointerType !== 'mouse') return
    let mejor: HTMLElement | null = cercano ? null : (e.target as Element).closest<HTMLElement>(selector)
    if (mejor && !cont.contains(mejor)) mejor = null
    let distancia = Infinity
    if (cercano) for (const el of cont.querySelectorAll<HTMLElement>(selector)) {
      const r = el.getBoundingClientRect()
      const [desde, hasta, p] = eje === 'y' ? [r.top, r.bottom, e.clientY] : [r.left, r.right, e.clientX]
      const d = p < desde ? desde - p : p > hasta ? p - hasta : 0
      if (d < distancia) { distancia = d; mejor = el }
    }
    resaltado.current = mejor
    setEstado((p) => siguiente(p, mejor ? medir(cont, mejor) : null))
  }, [ref, selector, eje, cercano])

  const onPointerLeave = useCallback(() => {
    resaltado.current = null
    setEstado((p) => siguiente(p, null))
  }, [])

  const onClick = useCallback((e: React.MouseEvent) => {
    if (cercano && !(e.target as Element).closest(selector)) resaltado.current?.click()
  }, [selector, cercano])

  return { estado, handlers: { onPointerMove, onPointerLeave, onClick }, resaltado }
}

/** El fondo que se mueve. Va primero adentro de un contenedor `relative`; los ítems, con `relative` para quedar arriba. */
export function Deslizador({ estado, velocidad = 'rapida', className, radio, viaje }: {
  estado: Deslizable
  /** El viaje que empezó el menú anterior (useIndicadorEntreRutas): lo sigue desde donde iba. */
  viaje?: Viaje
  /** rapida: hover · lenta: el activo de tabs y del menú lateral, que viaja más lejos. */
  velocidad?: 'rapida' | 'media' | 'lenta'
  className?: string
  /** El radio del ítem que cubre, si no es el de la clase. */
  radio?: string
}) {
  const span = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = span.current
    if (!viaje || !el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const css = getComputedStyle(document.documentElement)
    const valor = css.getPropertyValue(velocidad === 'lenta' ? '--duracion-lenta' : velocidad === 'media' ? '--duracion-media' : '--duracion-rapida').trim()
    // El build minifica `320ms` a `.32s`.
    const dur = (parseFloat(valor) || 0.32) * (valor.endsWith('ms') ? 1 : 1000)
    const pos = (c: Caja) => ({ transform: `translate(${c.x}px, ${c.y}px)`, width: `${c.w}px`, height: `${c.h}px` })
    el.animate([pos(viaje.desde), pos(viaje.hasta)], { duration: dur, easing: css.getPropertyValue('--ease-fluido').trim() || 'ease-out' })
  }, [viaje, velocidad])
  if (!estado.caja) return null
  const { x, y, w, h } = estado.caja
  return (
    <span
      ref={span}
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-0 left-0 ease-fluido',
        estado.viaja ? 'transition-[transform,width,height,opacity]' : 'transition-opacity',
        'motion-reduce:transition-opacity',
        velocidad === 'lenta' ? 'duration-(--duracion-lenta)' : velocidad === 'media' ? 'duration-(--duracion-media)' : 'duration-(--duracion-rapida)',
        className,
      )}
      style={{ transform: `translate(${x}px, ${y}px)`, width: w, height: h, opacity: estado.visible ? 1 : 0, borderRadius: radio }}
    />
  )
}

/* Cada ítem medido, en orden, con su radio; y el tamaño del contenido del contenedor (con lo que queda fuera del scroll). */
function useCajas(ref: RefObject<HTMLElement | null>, selector: string, clave: unknown) {
  const [medidas, setMedidas] = useState<{ cajas: (Caja & { r: string })[]; ancho: number; alto: number }>({ cajas: [], ancho: 0, alto: 0 })
  useLayoutEffect(() => {
    const cont = ref.current
    if (!cont) return
    const items = () => [...cont.querySelectorAll<HTMLElement>(selector)]
    const actualizar = () => setMedidas({
      cajas: items().map((el) => ({ ...medir(cont, el), r: getComputedStyle(el).borderRadius })),
      ancho: cont.scrollWidth,
      alto: cont.scrollHeight,
    })
    actualizar()
    const ro = new ResizeObserver(actualizar)
    ro.observe(cont)
    for (const el of items()) ro.observe(el)
    return () => ro.disconnect()
  }, [ref, selector, clave])
  return medidas
}

export type Etiqueta = { contenido: ReactNode; className?: string }

/** El activo de un grupo de opciones (tabs, botonera): un fondo que viaja de una opción a otra llevando el texto blanco
    recortado a su forma, así fondo y texto cambian juntos en vez de fundirse dos botones a la vez. Va como último hijo del
    contenedor (`relative`); `etiquetas` repite, en orden, el contenido de cada ítem de `todos` como se ve activo. */
export function CapaActiva({ todos, activa, clave, etiquetas, className }: {
  todos: string
  activa: string
  clave: unknown
  etiquetas: Etiqueta[]
  /** El fondo y el color del texto (ej. `bg-dash-blue text-white`). */
  className?: string
}) {
  /* El contenedor es el padre de la capa: su ref ya está puesta cuando corren estos efectos (la del padre todavía no). */
  const capa = useRef<HTMLDivElement>(null)
  const contenedor = useRef({ get current() { return capa.current?.parentElement ?? null } }).current
  const indicador = useIndicador(contenedor, activa, clave)
  const { cajas, ancho, alto } = useCajas(contenedor, todos, clave)
  const c = indicador.caja ?? { x: 0, y: 0, w: 0, h: 0 }
  const r = cajas.find((k) => k.x === c.x && k.w === c.w)?.r ?? '6px'
  return (
    <div
      ref={capa}
      aria-hidden
      className={cn(
        'pointer-events-none absolute top-0 left-0 ease-fluido duration-(--duracion-lenta)',
        indicador.viaja ? 'transition-[clip-path,opacity,background-color]' : 'transition-[opacity,background-color]',
        'motion-reduce:transition-opacity',
        className,
      )}
      style={{
        width: ancho, height: alto, opacity: indicador.visible && indicador.caja ? 1 : 0,
        clipPath: `inset(${c.y}px ${ancho - c.x - c.w}px ${alto - c.y - c.h}px ${c.x}px round ${r})`,
      }}
    >
      {etiquetas.map((e, i) => cajas[i] && (
        <span
          key={i}
          className={cn('absolute flex items-center justify-center whitespace-nowrap', e.className)}
          style={{ left: cajas[i].x, top: cajas[i].y, width: cajas[i].w, height: cajas[i].h }}
        >
          {e.contenido}
        </span>
      ))}
    </div>
  )
}

/** Para menús de Radix, que marcan el ítem resaltado (mouse o teclado) con `data-highlighted`: el fondo lo sigue. Va como
    primer hijo del contenido del menú, que tiene que ser `relative`. Si el menú tiene una lista con scroll propio (la
    campana), esa lista lleva el suyo y el de afuera la deja. */
export function ResalteDeMenu() {
  const marca = useRef<HTMLSpanElement>(null)
  const [estado, setEstado] = useState<Deslizable>(OCULTO)
  const [peligro, setPeligro] = useState(false)
  useLayoutEffect(() => {
    const cont = marca.current?.parentElement
    if (!cont) return
    cont.dataset.resalte = ''
    const actualizar = () => {
      let el = cont.querySelector<HTMLElement>('[data-highlighted]')
      if (el && (el.parentElement?.closest('[data-resalte]') !== cont || el.getAttribute('aria-disabled') === 'true')) el = null
      if (el) setPeligro(el.dataset.variant === 'destructive')
      setEstado((p) => siguiente(p, el ? medir(cont, el) : null))
    }
    const mo = new MutationObserver(actualizar)
    mo.observe(cont, { attributes: true, subtree: true, attributeFilter: ['data-highlighted'] })
    return () => mo.disconnect()
  }, [])
  return (
    <>
      <span ref={marca} hidden />
      <Deslizador estado={estado} className={cn('rounded-md', peligro ? 'bg-destructive/10 dark:bg-destructive/20' : 'bg-surface-muted')} />
    </>
  )
}

/* Número que rueda hasta el valor nuevo (métricas). "$1,234.50", "12", "98%": anima la cifra y deja igual lo de
   alrededor; si cambia el formato o el usuario pidió reducir movimiento, salta directo. */
function partir(texto: string) {
  const m = texto.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/s)
  if (!m) return null
  const [, prefijo, cifra, sufijo] = m
  const decimales = cifra.split('.')[1]?.length ?? 0
  const comas = cifra.includes(',')
  return {
    prefijo, sufijo, n: Number(cifra.replace(/,/g, '')),
    formato: (x: number) => prefijo + x.toLocaleString('en-US', { minimumFractionDigits: decimales, maximumFractionDigits: decimales, useGrouping: comas }) + sufijo,
  }
}

const DURA_NUMERO = 400

export function NumeroAnimado({ valor }: { valor: string }) {
  const [mostrado, setMostrado] = useState(valor)
  const previo = useRef(valor)
  useEffect(() => {
    const a = partir(previo.current)
    const b = partir(valor)
    previo.current = valor
    if (!a || !b || a.prefijo !== b.prefijo || a.sufijo !== b.sufijo || a.n === b.n || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMostrado(valor)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / DURA_NUMERO)
      setMostrado(k === 1 ? valor : b.formato(a.n + (b.n - a.n) * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [valor])
  return <>{mostrado}</>
}

/** Para lo que se monta con `{abierto && <X />}`: `salir()` deja ver la salida (`saliendo`) y llama a `onClose` cuando
    termina. Con reducir movimiento cierra al instante. */
export function useSalida(onClose: () => void, ms = 160) {
  const [saliendo, setSaliendo] = useState(false)
  const reloj = useRef(0)
  useEffect(() => () => clearTimeout(reloj.current), [])
  const salir = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return onClose()
    setSaliendo(true)
    clearTimeout(reloj.current)
    reloj.current = window.setTimeout(onClose, ms)
  }, [onClose, ms])
  return { saliendo, salir }
}

/** Resultados que aparecen (buscar, filtrar, cambiar de página): sólo los que no estaban suben de a uno; los que ya se
    veían no se mueven. Devuelve las props para el elemento de cada uno. Al montar no anima (la pantalla ya entra). */
export function useEntrantes(ids: string[], activo = true) {
  const previos = useRef<Set<string> | null>(null)
  const recientes = useRef(new Map<string, { i: number; t: number }>())
  const ahora = performance.now()
  if (activo && previos.current) {
    let n = 0
    for (const id of ids) if (!previos.current.has(id) && !recientes.current.has(id)) recientes.current.set(id, { i: n++, t: ahora })
  }
  useEffect(() => { previos.current = new Set(ids) })
  return (id: string): { 'data-entra'?: string } => {
    const r = recientes.current.get(id)
    if (!r) return {}
    if (ahora - r.t > 900) { recientes.current.delete(id); return {} }
    return { 'data-entra': String(Math.min(r.i, 8)) }
  }
}

