import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Ban, FileX, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { DocumentHtml } from '@/components/ui/document-html'
import { hojaDocumento } from '@/components/portal/hojas'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { FirmarDialog } from '@/components/portal/FirmarDialog'
import { aviso } from '@/components/ui/toaster'
import { NOMBRE_ESTADO_DOC, TONO_DOCUMENTO } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'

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
        <DocumentHtml html={hojaDocumento(doc, paciente)} title={doc.nombre} />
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
