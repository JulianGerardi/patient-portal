import { useEffect, useRef } from 'react'
import { TIERRA } from './mapa'

/* Globo de puntos que gira, con red de arcos entre ciudades (idea de globestudio.app, MIT; dibujado acá en canvas).
   Comparte el viewBox de Atencion.tsx: 0 100 800 800. */
const VISTA = { x: 0, y: 100, lado: 800 }
const CENTRO = { x: 400, y: 500 }
const RADIO = 250
const INCLINACION = 18
const GIRO = 5 // grados por segundo
const INICIO = -45

const CIUDADES: Record<string, [number, number]> = {
  la: [34, -118], ny: [40.7, -74], mex: [19.4, -99.1], sao: [-23.5, -46.6], ba: [-34.6, -58.4], lon: [51.5, -0.1],
  mad: [40.4, -3.7], lag: [6.5, 3.4], cpt: [-33.9, 18.4], dxb: [25.2, 55.3], del: [28.6, 77.2], sin: [1.35, 103.8],
  tok: [35.7, 139.7], syd: [-33.9, 151.2],
}
const ARCOS = [
  ['la', 'ny'], ['ny', 'lon'], ['ny', 'sao'], ['mex', 'mad'], ['ba', 'mad'], ['sao', 'lag'], ['lon', 'dxb'],
  ['mad', 'cpt'], ['dxb', 'del'], ['del', 'sin'], ['sin', 'syd'], ['tok', 'sin'], ['la', 'tok'], ['mex', 'ba'],
] as const

type V3 = [number, number, number]
const rad = Math.PI / 180
const unidad = (lat: number, lng: number): V3 => [Math.cos(lat * rad) * Math.cos(lng * rad), Math.cos(lat * rad) * Math.sin(lng * rad), Math.sin(lat * rad)]
const PUNTOS: V3[] = []
for (let i = 0; i < TIERRA.length; i += 2) PUNTOS.push(unidad(TIERRA[i], TIERRA[i + 1]))

function slerp(a: V3, b: V3, t: number): V3 {
  const w = Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const s = Math.sin(w) || 1
  const ka = Math.sin((1 - t) * w) / s
  const kb = Math.sin(t * w) / s
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]
}
const CURVAS = ARCOS.map(([a, b]) => {
  const pa = unidad(...CIUDADES[a])
  const pb = unidad(...CIUDADES[b])
  const alto = 0.08 + 0.22 * Math.acos(pa[0] * pb[0] + pa[1] * pb[1] + pa[2] * pb[2]) / Math.PI
  return Array.from({ length: 41 }, (_, i) => {
    const p = slerp(pa, pb, i / 40)
    const k = 1 + alto * Math.sin((Math.PI * i) / 40)
    return [p[0] * k, p[1] * k, p[2] * k] as V3
  })
})

export function Globo({ anima }: { anima: boolean }) {
  const lienzo = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const cv = lienzo.current!
    const ctx = cv.getContext('2d')!
    const azul = getComputedStyle(cv).getPropertyValue('--color-dash-blue').trim() || '#2563eb'
    let w = 0, h = 0, s = 1, ox = 0, oy = 0, raf = 0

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

    const dibujar = (ms: number) => {
      const seg = ms / 1000
      const l0 = (INICIO + (anima ? seg * GIRO : 0)) * rad
      const f0 = INCLINACION * rad
      const [cl, sl, cf, sf] = [Math.cos(l0), Math.sin(l0), Math.cos(f0), Math.sin(f0)]
      const cx = ox + CENTRO.x * s, cy = oy + CENTRO.y * s, R = RADIO * s
      /* Proyección ortográfica: [x, y en pantalla, z hacia el observador]. */
      const proy = ([a, b, c]: V3): V3 => {
        const x = -a * sl + b * cl
        const d = a * cl + b * sl
        return [cx + R * x, cy - R * (c * cf - d * sf), d * cf + c * sf]
      }

      ctx.clearRect(0, 0, w, h)
      const fondo = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R)
      fondo.addColorStop(0, 'rgba(255,255,255,0.7)')
      fondo.addColorStop(1, 'rgba(255,255,255,0.15)')
      ctx.fillStyle = fondo
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = azul; ctx.fillStyle = azul
      ctx.globalAlpha = 0.2; ctx.lineWidth = 1
      ctx.stroke()

      /* Grilla: meridianos cada 30° y paralelos cada 30°, sólo la cara visible. */
      ctx.globalAlpha = 0.12
      ctx.beginPath()
      const tramo = (pts: V3[]) => pts.forEach((p, i) => {
        const q = proy(p)
        if (q[2] < 0) return
        const prev = i > 0 ? proy(pts[i - 1]) : null
        if (prev && prev[2] >= 0) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1])
      })
      for (let lng = -180; lng < 180; lng += 30) tramo(Array.from({ length: 37 }, (_, i) => unidad(-90 + i * 5, lng)))
      for (let lat = -60; lat <= 60; lat += 30) tramo(Array.from({ length: 73 }, (_, i) => unidad(lat, -180 + i * 5)))
      ctx.stroke()

      for (const p of PUNTOS) {
        const [x, y, z] = proy(p)
        if (z < 0) { ctx.globalAlpha = 0.07; ctx.beginPath(); ctx.arc(x, y, 1.5 * s, 0, Math.PI * 2); ctx.fill(); continue }
        ctx.globalAlpha = 0.2 + 0.45 * z
        ctx.beginPath(); ctx.arc(x, y, (2 + 1.1 * z) * s, 0, Math.PI * 2); ctx.fill()
      }

      /* Arcos: visibles delante del globo o por fuera del disco; un cometa recorre cada uno. */
      const visible = ([x, y, z]: V3) => z >= 0 || Math.hypot(x - cx, y - cy) > R
      CURVAS.forEach((curva, n) => {
        const pts = curva.map(proy)
        ctx.globalAlpha = 0.28; ctx.lineWidth = 1.2 * s
        ctx.beginPath()
        pts.forEach((q, i) => (visible(q) && i > 0 && visible(pts[i - 1]) ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])))
        ctx.stroke()
        if (!anima) return
        const t = ((seg + n * 0.37) / 3.2) % 1
        for (let k = 0; k < 8; k++) {
          const i = Math.round((t - k * 0.02) * 40)
          if (i < 0 || !visible(pts[i])) continue
          ctx.globalAlpha = 0.9 * (1 - k / 8)
          ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], (2.6 - k * 0.25) * s, 0, Math.PI * 2); ctx.fill()
        }
      })

      Object.values(CIUDADES).forEach(([lat, lng], n) => {
        const [x, y, z] = proy(unidad(lat, lng))
        if (z < 0.05) return
        if (anima) {
          const t = ((seg + n * 0.53) / 2.4) % 1
          ctx.globalAlpha = 0.5 * (1 - t) * z; ctx.lineWidth = 1.2 * s
          ctx.beginPath(); ctx.arc(x, y, (4 + 16 * t) * s, 0, Math.PI * 2); ctx.stroke()
        }
        ctx.globalAlpha = z
        ctx.beginPath(); ctx.arc(x, y, 3.6 * s, 0, Math.PI * 2); ctx.fill()
      })
      ctx.globalAlpha = 1
      if (anima) raf = requestAnimationFrame(dibujar)
    }

    const ro = new ResizeObserver(() => { medir(); if (!anima) dibujar(0) })
    ro.observe(cv)
    medir()
    raf = requestAnimationFrame(dibujar)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [anima])

  return (
    <div aria-hidden className="absolute inset-8">
      <canvas ref={lienzo} className="block size-full" />
    </div>
  )
}
