import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Ban, FileX, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { DocumentSheet } from '@/components/ui/document-sheet'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { FirmarDialog } from '@/components/portal/FirmarDialog'
import { aviso } from '@/components/ui/toaster'
import { NOMBRE_ESTADO_DOC, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { CLINICA, fecha, type Documento, type Paciente } from '@/data/portal'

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
function Hoja({ doc, paciente }: { doc: Documento; paciente: Paciente }) {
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
        { role: 'Patient', name: paciente.nombre, signed: firmado ? { date: firmado, text: paciente.nombre } : undefined },
        { role: 'Provider', name: doc.profesional, signed: { date: fecha(doc.creado), text: doc.profesional } },
      ]}
      footer={`${CLINICA.nombre} · ${doc.nombre} · ${paciente.nombre}`}
    />
  )
}

export default function DocumentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { documentos, paciente, resolverDocumento } = usePortal()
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
          : doc.estado === 'Expired'
            ? { title: 'This document has expired', detail: `It can no longer be signed. Call ${CLINICA.telefono} and the clinic will send you a new one.` }
            : doc.estado === 'Pending' ? 'Read the whole document before signing.' : undefined}
        noticeTone={doc.estado === 'Rejected' || doc.estado === 'Expired' ? 'neutral' : 'info'}
        footer={doc.estado === 'Pending' ? (
          <div className="ml-auto flex gap-3">
            <Button variant="secondary" size="md" onClick={() => setRechazar(true)}><Ban /> Reject</Button>
            <Button size="md" onClick={() => setFirmar(true)}><PenLine /> Sign document</Button>
          </div>
        ) : undefined}
      >
        <Hoja doc={doc} paciente={paciente} />
      </DocumentViewer>

      {firmar && (
        <FirmarDialog onCancel={() => setFirmar(false)} onFirmar={() => {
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
