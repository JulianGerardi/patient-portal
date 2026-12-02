import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Ban, Eraser, FileX, PenLine, Printer, Signature } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ANCHO_PAGINA } from '@/lib/estilos'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { Tabs } from '@/components/ui/tabs'
import { Alert } from '@/components/ui/alert'
import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { Drawer, DrawerActions, DrawerSection } from '@/components/ui/drawer'
import { aviso } from '@/components/ui/toaster'
import { NOMBRE_ESTADO_DOC, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { CLINICA, fecha, type Documento, type Paciente } from '@/data/portal'

/** Lienzo para dibujar la firma con el mouse o el dedo; devuelve la imagen al soltar. */
function Lienzo({ onFirma }: { onFirma: (img: string | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const dibujando = useRef(false)
  const [vacio, setVacio] = useState(true)
  useEffect(() => {
    const c = ref.current!
    const r = c.getBoundingClientRect()
    c.width = r.width * devicePixelRatio
    c.height = r.height * devicePixelRatio
    const ctx = c.getContext('2d')!
    ctx.scale(devicePixelRatio, devicePixelRatio)
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0a2463'
  }, [])
  const punto = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const limpiar = () => {
    const c = ref.current!
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
    setVacio(true)
    onFirma(null)
  }
  return (
    <div>
      <div className="relative">
        <canvas
          ref={ref}
          aria-label="Draw your signature"
          className="h-40 w-full touch-none rounded-lg border border-dashed border-line-strong bg-surface-alt"
          onPointerDown={(e) => {
            dibujando.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            const ctx = ref.current!.getContext('2d')!
            ctx.beginPath()
            ctx.moveTo(...punto(e))
          }}
          onPointerMove={(e) => {
            if (!dibujando.current) return
            const ctx = ref.current!.getContext('2d')!
            ctx.lineTo(...punto(e))
            ctx.stroke()
            setVacio(false)
          }}
          onPointerUp={() => {
            dibujando.current = false
            if (!vacio) onFirma(ref.current!.toDataURL())
          }}
        />
        {vacio && <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] text-ink-faint">Sign here with your mouse or finger</span>}
        <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-ink-faint/50" />
      </div>
      <Button variant="ghost" size="sm" onClick={limpiar} disabled={vacio} className="mt-2"><Eraser /> Clear</Button>
    </div>
  )
}

function FirmaDrawer({ doc, paciente, onClose, onFirmado }: { doc: Documento; paciente: Paciente; onClose: () => void; onFirmado: () => void }) {
  const { firma, adoptarFirma } = usePortal()
  const [modo, setModo] = useState<'Draw' | 'Type'>(firma ? 'Draw' : 'Type')
  const [dibujo, setDibujo] = useState<string | null>(firma)
  const [texto, setTexto] = useState(paciente.nombre)
  const [acepto, setAcepto] = useState(false)
  const [firmando, setFirmando] = useState(false)
  const lista = (modo === 'Draw' ? !!dibujo : !!texto.trim()) && acepto
  const firmar = () => {
    setFirmando(true)
    window.setTimeout(() => {
      if (modo === 'Draw') adoptarFirma(dibujo)
      onFirmado()
    }, 600)
  }
  return (
    <Drawer open onClose={onClose} title="Sign document" size="lg"
      footer={<DrawerActions onCancel={onClose} onSave={firmar} saveDisabled={!lista || firmando} saveLabel={firmando ? 'Signing…' : 'Adopt and sign'} />}>
      <div className="flex flex-col gap-6">
        <DrawerSection title="Your signature" description={doc.nombre}>
          <Tabs size="sm" aria-label="Signature method" tabs={[{ value: 'Type', icon: PenLine }, { value: 'Draw', icon: Signature }] as const} value={modo} onChange={setModo} />
          {modo === 'Draw' ? <Lienzo onFirma={setDibujo} /> : (
            <div className="flex flex-col gap-3">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-medium text-ink">Full name</span>
                <input value={texto} onChange={(e) => setTexto(e.target.value)} className="h-9 rounded-md border border-line bg-surface px-3 text-[13px] focus:border-dash-blue focus:outline-none" />
              </label>
              <div aria-label="Signature preview" className="flex h-28 items-end justify-center rounded-lg border border-dashed border-line-strong bg-surface-alt px-6 pb-5">
                <span className="w-full border-b border-ink-faint/50 pb-1 text-center font-[cursive] text-[32px] leading-none text-[#0a2463] italic">{texto || ' '}</span>
              </div>
            </div>
          )}
        </DrawerSection>
        <label className="flex items-start gap-2.5 rounded-lg bg-surface-alt p-3">
          <Checkbox on={acepto} onChange={setAcepto} label="I agree to sign electronically" className="mt-0.5" />
          <span className="text-[12px] leading-relaxed text-ink-soft">
            I have read this document and agree that this electronic signature is as valid as my handwritten one.
          </span>
        </label>
      </div>
    </Drawer>
  )
}

/** El documento como lo arma la clínica (encabezado, datos del paciente y secciones), igual al visor del original. */
function Hoja({ doc, paciente, firma }: { doc: Documento; paciente: Paciente; firma: string | null }) {
  const secciones = doc.tipo === 'Clinical note' ? [
    { t: 'Medical history', l: ['Past medical conditions: patient reports no known medical conditions.', 'Current medications: ibuprofen 400 mg as needed.', 'Known allergies: penicillin (hives).', 'Past surgeries and/or hospitalizations: none reported.'] },
    { t: 'Findings', l: ['Missing tooth #19. Bone level adequate for implant placement.', 'Generalized mild plaque. No active caries detected.'] },
    { t: 'Additional notes', l: ['Patient responsibilities were discussed, including daily care, regular maintenance appointments and routine examination of the oral tissues.', 'The patient was discharged to return home in satisfactory condition.'] },
  ] : [
    { t: 'Purpose', l: ['This document explains the procedure your dentist recommended, the benefits, the risks and the alternatives, including no treatment.'] },
    { t: 'Your responsibilities', l: ['Attend scheduled appointments and follow the recommended sequence.', 'Tell us about changes in your health, medications or allergies.', 'Communicate concerns or changes in preferences promptly.'] },
    { t: 'Affirmations', l: ['My questions have been answered and I understand the information above.', 'My goals, timeline and financial considerations have been discussed.'] },
  ]
  return (
    <article className="mx-auto w-full max-w-[760px] rounded-lg bg-surface p-6 shadow-panel sm:p-10">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line-soft pb-6">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-info-bg text-base font-bold text-dash-blue">{CLINICA.iniciales}</span>
          <div>
            <p className="text-[15px] font-bold text-ink">{CLINICA.nombre}</p>
            <p className="text-[11px] text-ink-muted">{CLINICA.sede}</p>
          </div>
        </div>
        <p className="text-right text-[11px] leading-relaxed text-ink-muted">{CLINICA.direccion}<br />{CLINICA.telefono} · {CLINICA.email}</p>
      </header>
      <h2 className="mt-6 rounded-md bg-surface-alt px-3 py-2 text-[15px] font-bold text-ink">{doc.nombre.split(' · ')[0]}</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-[13px] sm:grid-cols-2">
        <div><dt className="inline font-semibold text-ink">Patient: </dt><dd className="inline text-ink-soft">{paciente.nombre}</dd></div>
        <div><dt className="inline font-semibold text-ink">Date of birth: </dt><dd className="inline text-ink-soft">{paciente.nacimiento} ({paciente.edad} yrs)</dd></div>
        <div><dt className="inline font-semibold text-ink">Date: </dt><dd className="inline text-ink-soft">{fecha(doc.creado)}</dd></div>
        <div><dt className="inline font-semibold text-ink">Provider: </dt><dd className="inline text-ink-soft">{doc.profesional}</dd></div>
      </dl>
      {secciones.map((s) => (
        <section key={s.t} className="mt-6">
          <h3 className="rounded-md bg-surface-alt px-3 py-2 text-[13px] font-bold text-ink">{s.t}</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-8 text-[13px] leading-relaxed text-ink-soft">{s.l.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      ))}
      <footer className="mt-10 grid gap-6 border-t border-line-soft pt-6 sm:grid-cols-2">
        <div>
          <p className="text-[11px] text-ink-muted">Patient signature</p>
          <div className="mt-2 flex h-16 items-end border-b border-ink-faint/60">
            {doc.estado === 'Signed' && (firma ? <img src={firma} alt="Your signature" className="max-h-14" /> : <span className="font-[cursive] text-2xl text-[#0a2463] italic">{paciente.nombre}</span>)}
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">{doc.estado === 'Signed' && doc.firmado ? `Signed ${fecha(doc.firmado)}` : 'Not signed yet'}</p>
        </div>
        <div>
          <p className="text-[11px] text-ink-muted">Provider</p>
          <p className="mt-2 flex h-16 items-end border-b border-ink-faint/60 text-[13px] font-semibold text-ink">{doc.profesional}</p>
        </div>
      </footer>
    </article>
  )
}

export default function DocumentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { documentos, paciente, resolverDocumento, firma } = usePortal()
  const doc = documentos.find((d) => d.id === id)
  const [firmar, setFirmar] = useState(false)
  const [rechazar, setRechazar] = useState(false)

  if (!doc) return (
    <div className={cn(ANCHO_PAGINA, 'px-4 py-16')}>
      <EmptyState icon={FileX} title="Document not found" detail="It may have been removed by the clinic." accion={{ label: 'Back to documents', onClick: () => navigate('/documents') }} />
    </div>
  )

  return (
    <div className="flex min-h-[calc(100svh-4rem)] flex-col">
      <div className="sticky top-0 z-10 border-b border-line-soft bg-surface">
        <div className={cn(ANCHO_PAGINA, 'flex h-14 items-center gap-3 px-4 sm:px-6')}>
          <Link to="/documents" className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] text-ink-soft hover:bg-surface-muted hover:text-ink"><ArrowLeft className="size-4" /> Back</Link>
          <span className="h-5 border-l border-line" aria-hidden />
          <h1 className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{doc.nombre}</h1>
          <Pill tone={TONO_DOCUMENTO[doc.estado]} size="sm" className="hidden sm:inline-flex">{NOMBRE_ESTADO_DOC[doc.estado]}</Pill>
          <Button variant="secondary" size="md" onClick={() => window.print()}><Printer /> <span className="max-sm:sr-only">Download PDF</span></Button>
        </div>
      </div>

      <div className={cn(ANCHO_PAGINA, 'flex-1 px-4 py-6 sm:px-6')}>
        {doc.estado === 'Rejected' && (
          <Alert tone="danger" title="You rejected this document" className="mx-auto mb-5 max-w-[760px]">
            The clinic was notified. If it was a mistake, call {CLINICA.telefono} and they will send it again.
          </Alert>
        )}
        <Hoja doc={doc} paciente={paciente} firma={firma} />
      </div>

      {doc.estado === 'Pending' && (
        <div className="sticky bottom-0 border-t border-line-soft bg-surface">
          <div className={cn(ANCHO_PAGINA, 'flex items-center justify-end gap-3 px-4 py-3 sm:px-6')}>
            <p className="mr-auto hidden text-[12px] text-ink-muted sm:block">Read the whole document before signing.</p>
            <Button variant="secondary" onClick={() => setRechazar(true)} className="hover:text-dash-bad-fg"><Ban /> Reject</Button>
            <Button onClick={() => setFirmar(true)}><Signature /> Sign document</Button>
          </div>
        </div>
      )}

      {firmar && (
        <FirmaDrawer doc={doc} paciente={paciente} onClose={() => setFirmar(false)} onFirmado={() => {
          resolverDocumento(doc.id, 'Signed')
          setFirmar(false)
          aviso.ok('Document signed. A copy stays in your documents.')
        }} />
      )}
      {rechazar && (
        <ConfirmDialog title="Reject this document?" tone="danger" confirmLabel="Reject document" onCancel={() => setRechazar(false)}
          onConfirm={() => { resolverDocumento(doc.id, 'Rejected'); setRechazar(false); aviso.ok('Document rejected. The clinic has been notified.') }}>
          The clinic will see it as rejected and may contact you. You won&apos;t be able to sign it afterwards unless they send it again.
        </ConfirmDialog>
      )}
    </div>
  )
}
