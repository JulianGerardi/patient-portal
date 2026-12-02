import { useEffect, useRef } from 'react'
import { TIERRA } from './mapa'

/* Mapa de puntos del login (idea de globestudio.app, MIT; dibujado acá en canvas): globo que gira o se mece, o mapa plano.
   Comparte el viewBox de Atencion.tsx (0 100 800 800) y le pasa cada cuadro las posiciones en ese viewBox (onFrame). */
export const VISTA = { x: 0, y: 100, lado: 800 }
export const CENTRO = { x: 400, y: 500 }

export type V3 = [number, number, number]
/** Proyecta un punto de la esfera al viewBox: [x, y, z]; z < 0 es la cara de atrás. */
export type Proyector = (p: V3) => V3

const rad = Math.PI / 180
export const unidad = (lat: number, lng: number): V3 => [Math.cos(lat * rad) * Math.cos(lng * rad), Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad)]
const PUNTOS: V3[] = []
const LATLNG: [number, number][] = []
for (let i = 0; i < TIERRA.length; i += 2) { PUNTOS.push(unidad(TIERRA[i], TIERRA[i + 1])); LATLNG.push([TIERRA[i], TIERRA[i + 1]]) }

/** Arco entre dos puntos de la esfera, levantado del suelo según la distancia. */
export function curva(a: V3, b: V3, n = 40): V3[] {
  const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const s = Math.sin(w) || 1
  const alto = 0.08 + 0.22 * (w / Math.PI)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n
    const ka = Math.sin((1 - t) * w) / s, kb = Math.sin(t * w) / s
    const k = 1 + alto * Math.sin(Math.PI * t)
    return [(a[0] * ka + b[0] * kb) * k, (a[1] * ka + b[1] * kb) * k, (a[2] * ka + b[2] * kb) * k]
  })
}

/** Mapa plano (equirectangular, sin la Antártida y un poco recortado a los costados) en el viewBox: lat/lng → x, y. */
export const PLANO = { x: -100, y: 250, ancho: 1000, alto: 456 }
export const plano = (lat: number, lng: number): [number, number] => [PLANO.x + ((lng + 180) / 360) * PLANO.ancho, PLANO.y + ((84 - lat) / 144) * PLANO.alto]

type Props = {
  anima: boolean
  /** Globo (con su radio) o mapa plano. */
  forma?: 'globo' | 'plano'
  radio?: number
  /** Vaivén de ±25° en vez de vuelta entera: lo que está anclado al mapa no se va atrás. */
  vaiven?: boolean
  inicio?: number
  onFrame?: (proy: Proyector, seg: number) => void
}

export function Globo({ anima, forma = 'globo', radio = 340, vaiven, inicio = -45, onFrame }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null)
  const cuadro = useRef(onFrame)
  useEffect(() => { cuadro.current = onFrame })

  useEffect(() => {
    const cv = lienzo.current!
    const ctx = cv.getContext('2d')!
    const azul = getComputedStyle(cv).getPropertyValue('--color-dash-blue').trim() || '#2563eb'
    let w = 0, h = 0, s = 1, ox = 0, oy = 0, raf = 0
    const inclinacion = 18 * rad

    const medir = () => {
      const r = cv.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      w = r.width; h = r.height
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      s = Math.min(w, h) / VISTA.lado
      ox = (w - VISTA.lado * s) / 2 - VISTA.x * s
      oy = (h - VISTA.lado * s) / 2 - VISTA.y * s
    }
    const px = (x: number, y: number) => [ox + x * s, oy + y * s] as const

    const dibujarPlano = (seg: number) => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = azul
      LATLNG.forEach(([lat, lng], i) => {
        const [x, y] = px(...plano(lat, lng))
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(seg * 0.8 + i * 0.37)
        ctx.beginPath(); ctx.arc(x, y, 2.4 * s, 0, Math.PI * 2); ctx.fill()
      })
      ctx.globalAlpha = 1
      cuadro.current?.((p) => p, seg)
    }

    const dibujarGlobo = (seg: number) => {
      const giro = vaiven ? 25 * Math.sin(seg * 0.25) : seg * 4
      const l0 = (inicio + (anima ? giro : 0)) * rad
      const [cl, sl, cf, sf] = [Math.cos(l0), Math.sin(l0), Math.cos(inclinacion), Math.sin(inclinacion)]
      const proy: Proyector = ([a, b, c]) => {
        const x = -a * sl + b * cl
        const d = a * cl + b * sl
        return [CENTRO.x + radio * x, CENTRO.y - radio * (c * cf - d * sf), d * cf + c * sf]
      }
      const [cx, cy] = px(CENTRO.x, CENTRO.y)
      const R = radio * s

      ctx.clearRect(0, 0, w, h)
      const fondo = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      fondo.addColorStop(0, 'rgba(255,255,255,0.6)')
      fondo.addColorStop(1, 'rgba(255,255,255,0.1)')
      ctx.fillStyle = fondo
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = azul; ctx.fillStyle = azul
      ctx.globalAlpha = 0.2; ctx.lineWidth = 1
      ctx.stroke()

      /* Grilla: meridianos y paralelos cada 30°, sólo la cara visible. */
      ctx.globalAlpha = 0.1
      ctx.beginPath()
      const tramo = (pts: V3[]) => pts.forEach((p, i) => {
        const q = proy(p)
        if (q[2] < 0) return
        const [x, y] = px(q[0], q[1])
        if (i > 0 && proy(pts[i - 1])[2] >= 0) ctx.lineTo(x, y); else ctx.moveTo(x, y)
      })
      for (let lng = -180; lng < 180; lng += 30) tramo(Array.from({ length: 37 }, (_, i) => unidad(-90 + i * 5, lng)))
      for (let lat = -60; lat <= 60; lat += 30) tramo(Array.from({ length: 73 }, (_, i) => unidad(lat, -180 + i * 5)))
      ctx.stroke()

      for (const p of PUNTOS) {
        const q = proy(p)
        const [x, y] = px(q[0], q[1])
        if (q[2] < 0) { ctx.globalAlpha = 0.06; ctx.beginPath(); ctx.arc(x, y, 1.5 * s, 0, Math.PI * 2); ctx.fill(); continue }
        ctx.globalAlpha = 0.2 + 0.45 * q[2]
        ctx.beginPath(); ctx.arc(x, y, (2 + 1.1 * q[2]) * s, 0, Math.PI * 2); ctx.fill()
      }
      ctx.globalAlpha = 1
      cuadro.current?.(proy, seg)
    }

    const dibujar = (ms: number) => {
      const seg = ms / 1000
      if (forma === 'plano') dibujarPlano(anima ? seg : 0); else dibujarGlobo(seg)
      if (anima) raf = requestAnimationFrame(dibujar)
    }

    const ro = new ResizeObserver(() => { medir(); if (!anima) dibujar(0) })
    ro.observe(cv)
    medir()
    raf = requestAnimationFrame(dibujar)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [anima, forma, radio, vaiven, inicio])

  return (
    <div aria-hidden className="absolute inset-8 opacity-60">
      <canvas ref={lienzo} className="block size-full" />
    </div>
  )
}
