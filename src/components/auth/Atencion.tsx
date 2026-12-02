import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarCheck, FileSignature, ListChecks, type LucideIcon } from 'lucide-react'
import paciente from '@/assets/login-paciente.webp'
import { cn } from '@/lib/utils'
import { TarjetaAviso } from '@/components/ui/toaster'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Pill } from '@/components/ui/pill'
import { Panel } from '@/components/dashboard/primitives'
import { TarjetaTurno } from '@/components/scheduling/TarjetaTurno'
import { InnerCard } from '@/components/portal/piezas'
import { PlanCard } from '@/pages/Treatments'
import { PLANES, TURNOS, fecha } from '@/data/portal'
import { Globo, unidad, type Proyector } from './Globo'

/* La ilustración del login, pensada para el paciente (Julián, 2026-12-02): el mensaje que rota como en el login de
   red-clone y, debajo, lo que el paciente hace en el portal. Dos variantes, ?v=1 (globo) y ?v=2 (vitrina con las
   piezas reales). Ver design-reference/portal.md, "Login". El SVG comparte el viewBox 0 100 800 800 con Globo. */
const R = 56

function useMovimiento() {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const m = window.matchMedia('(prefers-reduced-motion: reduce)')
    const f = () => setOk(!m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return ok
}

/* La persona sale del punto (translate al punto + escala); los puntos del mundo laten de a uno. */
const ESTILOS = `
@media (prefers-reduced-motion: no-preference) {
  .at-sale { animation: at-sale 800ms cubic-bezier(.2,1.35,.4,1) var(--d, 0ms) both }
  .at-late { animation: at-late 4.8s ease-out var(--d, 0ms) infinite }
  .at-onda { animation: at-onda 1100ms ease-out var(--d, 0ms) both }
}
@keyframes at-sale { from { transform: translate(var(--dx), var(--dy)) scale(.15); opacity: 0 } 30% { opacity: 1 } }
@keyframes at-late { from { r: 3; opacity: .5 } 40%, to { r: 22; opacity: 0 } }
@keyframes at-onda { from { r: 6; opacity: .6 } to { r: 80; opacity: 0 } }
`

/** Una persona: anillo azul suave y la foto. */
function Persona({ src, x, y, r = R }: { src: string; x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r + 4} className="fill-surface/70 stroke-dash-blue/25" strokeWidth={1.5} />
      <image href={src} x={x - r} y={y - r} width={2 * r} height={2 * r} />
    </>
  )
}

/** Sale del punto (px, py) hacia (x, y). */
const sale = (x: number, y: number, px: number, py: number, d: number): CSSProperties =>
  ({ '--dx': `${px - x}px`, '--dy': `${py - y}px`, '--d': `${d}ms`, transformOrigin: `${x}px ${y}px` }) as CSSProperties

/* Las clínicas de Confidentally por el mundo (Julián: "marcamos este de global"): un punto que late; al pasar el mouse
   (o solas, de a una) sale su globo con la clínica, la ciudad y sus dentistas y pacientes. Datos de ejemplo. */
const DIENTE = 'M7.6 2C4.9 2 3 4.1 3 7.1c0 1.8.4 3 .9 4.6.4 1.4.6 2.7.8 4.4.2 2 .5 4.6 2 4.6 1.4 0 1.8-1.8 2.2-4.1.3-1.8.6-3.2 1.4-3.2h1.4c.8 0 1.1 1.4 1.4 3.2.4 2.3.8 4.1 2.2 4.1 1.5 0 1.8-2.6 2-4.6.2-1.7.4-3 .8-4.4.5-1.6.9-2.8.9-4.6C21 4.1 19.1 2 16.4 2c-1.6 0-2.7.6-4.4.6S9.2 2 7.6 2Z'
type Clinica = { lat: number; lng: number; nombre: string; lugar: string; dentistas: number; pacientes: string }
const CLINICAS: Clinica[] = [
  { lat: 34, lng: -118.2, nombre: 'Red Dental Studio', lugar: 'Los Angeles, US', dentistas: 6, pacientes: '2,140' },
  { lat: 49.3, lng: -123.1, nombre: 'Harbour Dental', lugar: 'Vancouver, CA', dentistas: 4, pacientes: '1,310' },
  { lat: 19.4, lng: -99.1, nombre: 'Sonrisa Clínica Dental', lugar: 'Mexico City, MX', dentistas: 8, pacientes: '3,020' },
  { lat: 25.8, lng: -80.2, nombre: 'Bayfront Smiles', lugar: 'Miami, US', dentistas: 5, pacientes: '1,870' },
  { lat: 4.7, lng: -74.1, nombre: 'Odonto Andes', lugar: 'Bogotá, CO', dentistas: 7, pacientes: '2,460' },
  { lat: -12, lng: -77, nombre: 'Dental Pacífico', lugar: 'Lima, PE', dentistas: 3, pacientes: '980' },
  { lat: -34.6, lng: -58.4, nombre: 'Estudio Dental Palermo', lugar: 'Buenos Aires, AR', dentistas: 9, pacientes: '3,540' },
  { lat: -33.4, lng: -70.6, nombre: 'Clínica Los Andes', lugar: 'Santiago, CL', dentistas: 4, pacientes: '1,420' },
  { lat: -8, lng: -34.9, nombre: 'Sorriso Recife', lugar: 'Recife, BR', dentistas: 5, pacientes: '1,760' },
  { lat: 64.1, lng: -21.9, nombre: 'Tannlæknar Reykjavík', lugar: 'Reykjavík, IS', dentistas: 2, pacientes: '640' },
  { lat: 14.7, lng: -17.4, nombre: 'Clinique Dentaire Dakar', lugar: 'Dakar, SN', dentistas: 3, pacientes: '870' },
  { lat: 6.5, lng: 3.4, nombre: 'Lagos Dental Care', lugar: 'Lagos, NG', dentistas: 6, pacientes: '2,210' },
  { lat: -33.9, lng: 18.4, nombre: 'Table Bay Dental', lugar: 'Cape Town, ZA', dentistas: 4, pacientes: '1,350' },
  { lat: 41.9, lng: 12.5, nombre: 'Studio Dentistico Roma', lugar: 'Rome, IT', dentistas: 5, pacientes: '1,690' },
  { lat: 30, lng: 31.2, nombre: 'Nile Dental Center', lugar: 'Cairo, EG', dentistas: 7, pacientes: '2,730' },
  { lat: 55.8, lng: 37.6, nombre: 'Dental Arbat', lugar: 'Moscow, RU', dentistas: 6, pacientes: '2,050' },
  { lat: 25.2, lng: 55.3, nombre: 'Marina Dental Clinic', lugar: 'Dubai, AE', dentistas: 8, pacientes: '2,890' },
  { lat: 19.1, lng: 72.9, nombre: 'Smile Care Mumbai', lugar: 'Mumbai, IN', dentistas: 10, pacientes: '4,120' },
  { lat: 1.35, lng: 103.8, nombre: 'Orchard Dental', lugar: 'Singapore, SG', dentistas: 5, pacientes: '1,980' },
  { lat: 35.7, lng: 139.7, nombre: 'Shibuya Dental Office', lugar: 'Tokyo, JP', dentistas: 6, pacientes: '2,330' },
  { lat: -33.9, lng: 151.2, nombre: 'Harbourside Dental', lugar: 'Sydney, AU', dentistas: 4, pacientes: '1,540' },
]
const PUNTOS_CLINICAS = CLINICAS.map((c) => unidad(c.lat, c.lng))
const TALLO = 30, ANCHO = 236, ALTO_GLOBO = 76

/** El ícono de Confidentally (GalleryVerticalEnd, el del logo de la app) en un cuadrado azul. */
function Marca({ x, y, lado = 34 }: { x: number; y: number; lado?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={lado} height={lado} rx={8} className="fill-dash-blue" />
      <g transform={`translate(${lado / 2} ${lado / 2}) scale(${lado / 34}) translate(-12 -12)`} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-surface">
        <path d="M7 2h10M5 6h14" />
        <rect width={18} height={12} x={3} y={10} rx={2} />
      </g>
    </g>
  )
}

/** El globo de una clínica: sale del punto, con la marca, el nombre, la ciudad y sus dentistas y pacientes. */
function GloboClinica({ c }: { c: Clinica }) {
  const arriba = -TALLO - ALTO_GLOBO
  return (
    <g className="at-sale" style={sale(0, arriba / 2, 0, 0, 0)}>
      <line y1={-4} y2={-TALLO} strokeWidth={1.5} className="stroke-dash-blue/50" />
      <g style={{ filter: 'drop-shadow(0 6px 14px rgb(29 86 188 / 0.18))' }}>
        <rect x={-ANCHO / 2} y={arriba} width={ANCHO} height={ALTO_GLOBO} rx={14} strokeWidth={1.5} className="fill-surface stroke-dash-blue/25" />
      </g>
      <Marca x={-ANCHO / 2 + 12} y={arriba + 12} />
      <text x={-ANCHO / 2 + 56} y={arriba + 26} className="fill-ink text-[15px] font-bold">{c.nombre}</text>
      <text x={-ANCHO / 2 + 56} y={arriba + 44} className="fill-ink-muted text-[13px]">{c.lugar}</text>
      <g transform={`translate(${-ANCHO / 2 + 56} ${arriba + 51})`} className="text-[12.5px]">
        <path d={DIENTE} transform="scale(0.56)" className="fill-dash-blue" />
        <text x={18} y={11} className="fill-ink-soft">{c.dentistas} dentists</text>
        <g transform="translate(92 0) scale(0.56)" fill="none" strokeWidth={2.4} strokeLinecap="round" className="stroke-dash-blue">
          <circle cx={12} cy={8} r={4} /><path d="M20 21a8 8 0 0 0-16 0" />
        </g>
        <text x={110} y={11} className="fill-ink-soft">{c.pacientes} patients</text>
      </g>
    </g>
  )
}

/* Lo que el paciente hace en el portal, un slide por cosa: el mensaje, lo que sale del mapa y el aviso de la app. */
type Slide = { lead: string; acento: string; nota: string; icono: LucideIcon; titulo: string; detalle: string; aviso: string }
const SLIDES: Slide[] = [
  { lead: 'Your visits,', acento: 'one tap away.', nota: 'Confirm or cancel your appointments without calling the office.', icono: CalendarCheck, titulo: 'Appointment confirmed', detalle: 'Implant consultation · Dec 9, 10:00 AM', aviso: 'The appointment has been successfully confirmed.' },
  { lead: 'Sign your documents', acento: 'from home.', nota: 'Consents and forms, ready to read and sign online.', icono: FileSignature, titulo: 'Medical History Update', detalle: 'Signed electronically · Nov 19', aviso: 'Document signed.' },
  { lead: 'Your treatment plan,', acento: 'clearly explained.', nota: 'Compare every option and its cost, and decide when you are ready.', icono: ListChecks, titulo: 'Implant restoration', detalle: '2 options · Your portion from $1,650', aviso: 'The treatment plan has been successfully accepted.' },
]
const RITMO = 4400

function useSlides(anima: boolean) {
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    if (!anima) return
    const id = window.setTimeout(() => setSlide((s) => (s + 1) % SLIDES.length), RITMO)
    return () => window.clearTimeout(id)
  }, [anima, slide])
  return [slide, setSlide] as const
}

/** El mensaje de arriba, como el PITCH del login de red-clone: alto fijo para que no salte al cambiar. */
function Mensaje({ slide }: { slide: number }) {
  return (
    <div className="relative h-[124px] w-full max-w-[420px] shrink-0 text-center">
      {SLIDES.map((p, i) => (
        <div key={p.lead} className={cn('absolute inset-0 transition-[opacity,transform] duration-300 ease-out', i === slide ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0')}>
          <p className="text-[32px] leading-[1.15] font-bold text-ink">{p.lead}<br /><span className="text-dash-blue">{p.acento}</span></p>
          <p className="mx-auto mt-3 max-w-[340px] text-[13px] leading-relaxed text-ink-muted">{p.nota}</p>
        </div>
      ))}
    </div>
  )
}

/** Barras que se llenan con el tiempo del slide, como en el login de red-clone; se puede saltar de slide. */
function Barras({ slide, onSlide }: { slide: number; onSlide: (i: number) => void }) {
  return (
    <div className="relative flex shrink-0 items-center gap-1.5">
      {SLIDES.map((p, i) => (
        <button key={p.lead} type="button" onClick={() => onSlide(i)} aria-label={`Show ${p.acento}`} className="relative h-1 w-10 overflow-hidden rounded-full bg-dash-blue/15">
          <span key={slide} style={i === slide ? { animationDuration: `${RITMO}ms` } : undefined}
            className={cn('absolute inset-y-0 left-0 bg-dash-blue', i < slide ? 'w-full' : i === slide ? 'w-full motion-safe:animate-[login-barra_linear_both]' : 'w-0')} />
        </button>
      ))}
    </div>
  )
}

/** El aviso de la app (ui/toaster) de lo que acaba de pasar, con el ciclo del login de red-clone. */
function Aviso({ slide }: { slide: number }) {
  return (
    <div key={slide} style={{ animationDuration: `${RITMO}ms` }} className="flex w-full max-w-[400px] justify-center motion-safe:animate-[login-aviso-ciclo_linear_both]">
      <TarjetaAviso tipo="ok" mensaje={SLIDES[slide].aviso} />
    </div>
  )
}

/* 1 · Globo: la paciente en su ciudad y, en cada slide, lo que hizo sale de su punto como un globo. */
const CASA = unidad(34, -118.2)
const ANCHO_SLIDE = 350

function GloboSlide({ s }: { s: Slide }) {
  const Icono = s.icono
  const x = R + 18, y = -ALTO_PACIENTE - 38
  return (
    <g className="at-sale" style={sale(x + ANCHO_SLIDE / 2, y + 34, 0, -ALTO_PACIENTE, 250)}>
      <g style={{ filter: 'drop-shadow(0 8px 18px rgb(29 86 188 / 0.18))' }}>
        <rect x={x} y={y} width={ANCHO_SLIDE} height={68} rx={16} strokeWidth={1.5} className="fill-surface stroke-dash-blue/25" />
      </g>
      <rect x={x + 12} y={y + 14} width={40} height={40} rx={10} className="fill-dash-count-bg" />
      <Icono x={x + 22} y={y + 24} width={20} height={20} className="text-dash-blue" />
      <text x={x + 64} y={y + 31} className="fill-ink text-[16px] font-bold">{s.titulo}</text>
      <text x={x + 64} y={y + 51} className="fill-ink-muted text-[13.5px]">{s.detalle}</text>
    </g>
  )
}
const ALTO_PACIENTE = 104

function PuntosClinicas({ minis, onEncima }: { minis: React.MutableRefObject<(SVGGElement | null)[]>; onEncima: (i: number | null) => void }) {
  return CLINICAS.map((_, i) => (
    <g key={i} ref={(el) => { minis.current[i] = el }} style={{ opacity: 0 }} className="cursor-pointer" onPointerEnter={() => onEncima(i)} onPointerLeave={() => onEncima(null)}>
      <circle r={3} fill="none" strokeWidth={1.5} className="at-late stroke-dash-blue" style={{ '--d': `${1500 + ((i * 7) % CLINICAS.length) * 200}ms`, opacity: 0 } as CSSProperties} />
      <circle r={4} className="fill-dash-blue/80 stroke-surface" strokeWidth={1.5} />
      <circle r={16} fill="transparent" />
    </g>
  ))
}

/** Pone cada clínica (y su globo, si hay uno abierto) donde cae en el globo en este cuadro. */
function useClinicas() {
  const minis = useRef<(SVGGElement | null)[]>([])
  const globo = useRef<SVGGElement | null>(null)
  const [activa, setActiva] = useState<number | null>(null)
  const activaRef = useRef(activa)
  activaRef.current = activa
  const ubicar = (proy: Proyector) => PUNTOS_CLINICAS.forEach((p, i) => {
    const [x, y, z] = proy(p)
    const op = String(Math.max(0, Math.min(1, z * 4)))
    if (i === activaRef.current && globo.current) { globo.current.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); globo.current.style.opacity = op }
    const g = minis.current[i]
    if (g) { g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`); g.style.opacity = op; g.style.pointerEvents = z > 0.2 ? 'auto' : 'none' }
  })
  const capa = (
    <>
      <PuntosClinicas minis={minis} onEncima={(i) => i !== null && setActiva(i)} />
      {activa !== null && <g key={activa} ref={(el) => { globo.current = el }} className="pointer-events-none"><GloboClinica c={CLINICAS[activa]} /></g>}
    </>
  )
  return { ubicar, capa, cerrar: () => setActiva(null) }
}

function VarianteGlobo({ anima }: { anima: boolean }) {
  const [slide, setSlide] = useSlides(anima)
  const casa = useRef<SVGGElement>(null)
  const clinicas = useClinicas()
  const cuadro = (proy: Proyector) => {
    clinicas.ubicar(proy)
    const [x, y, z] = proy(CASA)
    casa.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
    if (casa.current) casa.current.style.opacity = String(Math.max(0, Math.min(1, z * 3)))
  }
  return (
    <>
      <div className="absolute inset-x-0 top-[17%] bottom-0"><Globo anima={anima} vaiven inicio={-112} radio={300} onFrame={cuadro} /></div>
      <svg aria-hidden viewBox="0 100 800 800" className="absolute inset-x-0 top-[17%] bottom-0 size-full p-8" style={{ height: "83%" }}>
        <style>{ESTILOS}</style>
        {clinicas.capa}
        <g ref={casa}>
          <circle r={0} fill="none" strokeWidth={2} className="at-onda stroke-dash-blue" style={{ '--d': '300ms' } as CSSProperties} />
          <circle r={7} className="fill-dash-blue stroke-surface" strokeWidth={2} />
          <line y1={-7} y2={-ALTO_PACIENTE + R + 4} strokeWidth={2} className="stroke-dash-blue/50" />
          <g className="at-sale" style={sale(0, -ALTO_PACIENTE, 0, 0, 400)}><Persona src={paciente} x={0} y={-ALTO_PACIENTE} /></g>
          <g key={slide}><GloboSlide s={SLIDES[slide]} /></g>
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-10 pt-14"><Mensaje slide={slide} /></div>
      <div className="absolute inset-x-0 bottom-10 flex flex-col items-center gap-4 px-10">
        <Aviso slide={slide} />
        <Barras slide={slide} onSlide={setSlide} />
      </div>
    </>
  )
}

/* 2 · Vitrina: el mensaje arriba y, debajo, las piezas reales del portal haciendo eso (como DiaEnVivo de red-clone). */
const PROPUESTO = TURNOS.find((t) => t.estado === 'Proposed')!
const RESERVADO = TURNOS.find((t) => t.estado === 'Booked')!
const PLAN = PLANES[0]

function Pantalla({ slide }: { slide: number }) {
  const [hecho, setHecho] = useState(false)
  useEffect(() => {
    setHecho(false)
    const t = window.setTimeout(() => setHecho(true), 1300)
    return () => window.clearTimeout(t)
  }, [slide])
  const LLEGA = 'motion-safe:animate-[login-fila-entra_480ms_var(--ease-fluido)_both]'
  if (slide === 0) return (
    <Panel title="Appointments" bodyClassName="gap-2 pt-0">
      {[PROPUESTO, RESERVADO].map((t, i) => {
        const confirmado = t === PROPUESTO && hecho
        return (
          <div key={t.id} style={{ animationDelay: `${i * 80}ms` }} className={LLEGA}>
            <TarjetaTurno
              tono={t.estado === 'Booked' || confirmado ? 'info' : 'warning'} etiqueta={confirmado ? 'Booked' : t.estado}
              nombre={t.profesional} motivo={t.motivo} cuando={`${fecha(t.fecha)} · ${t.hora}`} lugar={t.lugar}
              acciones={t === PROPUESTO && !confirmado && (<><Button variant="secondary" size="sm">Cancel</Button><Button size="sm" className="motion-safe:animate-[login-fila-resalta_1250ms_ease-out_250ms_both]">Confirm</Button></>)}
            />
          </div>
        )
      })}
    </Panel>
  )
  if (slide === 1) return (
    <Panel title="Documents" bodyClassName="gap-2 pt-0">
      <Alert title={hecho ? '1 document waiting for your review' : '2 documents waiting for your review'} />
      {[['Medical History Update', 'Nov 19, 2026'], ['Clinical Note · Comprehensive exam', 'Nov 14, 2026']].map(([nombre, cuando], i) => {
        const firmado = i === 0 && hecho
        return (
          <InnerCard key={nombre} style={{ animationDelay: `${i * 80}ms` }} className={cn('flex items-center gap-3 p-3', LLEGA)}>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-ink">{nombre}</span>
              <span className="text-[11px] text-ink-muted">Assigned: {cuando}</span>
            </span>
            <Pill tone={firmado ? 'success' : 'warning'} size="sm">{firmado ? 'Signed' : 'Pending Signature'}</Pill>
            <Button size="sm" variant={firmado ? 'secondary' : 'primary'}>{firmado ? 'Review' : 'Sign'}</Button>
          </InnerCard>
        )
      })}
    </Panel>
  )
  return <div className={LLEGA}><PlanCard plan={hecho ? { ...PLAN, casos: PLAN.casos.map((c, i) => ({ ...c, estado: i === 0 ? 'Accepted' : 'Discarded' })) } : PLAN} onAbrir={() => {}} /></div>
}

function VarianteVitrina({ anima }: { anima: boolean }) {
  const [slide, setSlide] = useSlides(anima)
  return (
    <>
      <div className="absolute inset-0 opacity-50"><Globo anima={anima} vaiven inicio={-112} /></div>
      <div className="relative flex h-full flex-col items-center justify-center px-10 py-12">
        <Mensaje slide={slide} />
        <div className="relative mt-6 h-[330px] w-full shrink-0 xl:h-[380px]">
          <div inert aria-hidden className="absolute top-0 left-1/2 w-[520px] origin-top -translate-x-1/2 scale-[0.78] xl:scale-[0.9]">
            <div key={slide} className="flex flex-col gap-3 rounded-xl bg-surface/70 p-3 shadow-[0_24px_60px_rgb(29_86_188/0.12)] ring-1 ring-line-soft"><Pantalla slide={slide} /></div>
          </div>
        </div>
        <Aviso slide={slide} />
        <div className="mt-4"><Barras slide={slide} onSlide={setSlide} /></div>
      </div>
    </>
  )
}

export function Atencion() {
  const anima = useMovimiento()
  const [params] = useSearchParams()
  return params.get('v') === '2' ? <VarianteVitrina anima={anima} /> : <VarianteGlobo anima={anima} />
}
