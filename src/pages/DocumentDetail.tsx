import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Ban, Eraser, FileX, Signature } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { DocumentSheet } from '@/components/ui/document-sheet'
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

function FirmaDrawer({ doc, onClose, onFirmado }: { doc: Documento; onClose: () => void; onFirmado: () => void }) {
  const { firma, adoptarFirma } = usePortal()
  const [dibujo, setDibujo] = useState<string | null>(firma)
  const [redibujar, setRedibujar] = useState(!firma)
  const [firmando, setFirmando] = useState(false)
  const firmar = () => {
    setFirmando(true)
    window.setTimeout(() => { adoptarFirma(dibujo); onFirmado() }, 600)
  }
  /* Como el original: se dibuja la firma, se ve la vista previa y "Adopt Signature" firma. */
  return (
    <Drawer open onClose={onClose} title="Sign document" size="lg"
      footer={<DrawerActions onCancel={onClose} onSave={firmar} saveDisabled={!dibujo || firmando} saveLabel={firmando ? 'Signing…' : 'Adopt Signature'} />}>
      <DrawerSection title="Draw" description={doc.nombre}>
        {redibujar ? <Lienzo onFirma={setDibujo} /> : (
          <div className="flex flex-col items-start gap-2">
            <div aria-label="Signature preview" className="flex h-40 w-full items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface-alt">
              {dibujo && <img src={dibujo} alt="Your signature" className="max-h-full" />}
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setDibujo(null); setRedibujar(true) }}><Eraser /> Draw again</Button>
          </div>
        )}
      </DrawerSection>
    </Drawer>
  )
}

const SECCIONES: Record<string, { t: string; l: string[] }[]> = {
  'Clinical note': [
    { t: 'Medical history', l: ['Past medical conditions: patient reports no known medical conditions.', 'Current medications: ibuprofen 400 mg as needed.', 'Known allergies: penicillin (hives).', 'Past surgeries and/or hospitalizations: none reported.'] },
    { t: 'Findings', l: ['Missing tooth #19. Bone level adequate for implant placement.', 'Generalized mild plaque. No active caries detected.'] },
    { t: 'Additional notes', l: ['Patient responsibilities were discussed, including daily care, regular maintenance appointments and routine examination of the oral tissues.', 'The patient was discharged to return home in satisfactory condition.'] },
  ],
  otro: [
    { t: 'Purpose', l: ['This document explains the procedure your dentist recommended, the benefits, the risks and the alternatives, including no treatment.'] },
    { t: 'Your responsibilities', l: ['Attend scheduled appointments and follow the recommended sequence.', 'Tell us about changes in your health, medications or allergies.', 'Communicate concerns or changes in preferences promptly.'] },
    { t: 'Affirmations', l: ['My questions have been answered and I understand the information above.', 'My goals, timeline and financial considerations have been discussed.'] },
  ],
}

/** La hoja de documentos de red-clone (ui/document-sheet) con los datos del documento. */
function Hoja({ doc, paciente, firma }: { doc: Documento; paciente: Paciente; firma: string | null }) {
  const firmado = doc.estado === 'Signed' && doc.firmado ? fecha(doc.firmado) : null
  return (
    <DocumentSheet
      clinic={{ initials: CLINICA.iniciales, name: CLINICA.nombre, detail: `${CLINICA.sede}\n${CLINICA.direccion}\n${CLINICA.telefono} · ${CLINICA.email}` }}
      meta={['Created', fecha(doc.creado)]}
      type={doc.tipo}
      title={doc.nombre}
      summary={[
        { label: 'Patient', value: paciente.nombre },
        { label: 'Date of birth', value: `${paciente.nacimiento} (${paciente.edad} yrs)` },
        { label: 'Patient number', value: paciente.numero },
        { label: 'Provider', value: doc.profesional },
        { label: 'Date', value: fecha(doc.creado) },
        { label: 'Location', value: CLINICA.sede },
      ]}
      sections={(SECCIONES[doc.tipo] ?? SECCIONES.otro).map((x) => ({
        title: x.t,
        content: <ul className="list-disc space-y-1 pl-5">{x.l.map((y) => <li key={y}>{y}</li>)}</ul>,
      }))}
      signatures={[
        { role: 'Patient', name: paciente.nombre, signed: firmado ? { date: firmado, image: firma ?? undefined, text: firma ? undefined : paciente.nombre } : undefined },
        { role: 'Provider', name: doc.profesional, signed: { date: fecha(doc.creado), text: doc.profesional } },
      ]}
      footer={`${CLINICA.nombre} · ${doc.nombre} · ${paciente.nombre}`}
    />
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
    <EmptyState icon={FileX} title="Document not found" detail="It may have been removed by the clinic." accion={{ label: 'Back to documents', onClick: () => navigate('/documents') }} className="py-16" />
  )

  return (
    <>
      <DocumentViewer
        title={doc.nombre}
        subtitle={`${doc.tipo} · ${paciente.nombre}`}
        status={<Pill tone={TONO_DOCUMENTO[doc.estado]}>{NOMBRE_ESTADO_DOC[doc.estado]}</Pill>}
        backLabel="Back to documents"
        onBack={() => navigate('/documents')}
        onPdf={() => window.print()}
        notice={doc.estado === 'Rejected'
          ? { title: 'You rejected this document', detail: `The clinic was notified. If it was a mistake, call ${CLINICA.telefono} and they will send it again.` }
          : doc.estado === 'Pending' ? 'Read the whole document before signing.' : undefined}
        noticeTone={doc.estado === 'Rejected' ? 'neutral' : 'info'}
        footer={doc.estado === 'Pending' ? (
          <div className="ml-auto flex gap-3">
            <Button variant="secondary" size="md" onClick={() => setRechazar(true)}><Ban /> Reject</Button>
            <Button size="md" onClick={() => setFirmar(true)}><Signature /> Sign Document</Button>
          </div>
        ) : undefined}
      >
        <Hoja doc={doc} paciente={paciente} firma={firma} />
      </DocumentViewer>

      {firmar && (
        <FirmaDrawer doc={doc} onClose={() => setFirmar(false)} onFirmado={() => {
          resolverDocumento(doc.id, 'Signed')
          setFirmar(false)
          aviso.ok('Document signed.')
        }} />
      )}
      {rechazar && (
        <ConfirmDialog title="Reject document" tone="danger" confirmLabel="Reject" onCancel={() => setRechazar(false)}
          onConfirm={() => { resolverDocumento(doc.id, 'Rejected'); setRechazar(false); aviso.ok('Document rejected.') }}>
          Are you sure you want to reject this document?
        </ConfirmDialog>
      )}
    </>
  )
}
