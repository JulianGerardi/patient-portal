import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Ban, FileX, PenLine } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { DocumentViewer } from '@/components/ui/document-viewer'
import { usePantallaCompleta, VisorEnLinea } from '@/components/portal/MaestroDetalle'
import { DocumentHtml } from '@/components/ui/document-html'
import { hojaDocumento } from '@/components/portal/hojas'
import { EmptyState } from '@/components/ui/empty-state'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { FirmaFacil } from '@/components/portal/FirmaFacil'
import { aviso } from '@/components/ui/toaster'
import { Card, NOMBRE_ESTADO_DOC, SOBRE_HOJA, TONO_DOCUMENTO, useVolver } from '@/components/portal/piezas'
import { Alert } from '@/components/ui/alert'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'

/** `enLinea`: en escritorio, al lado de la lista; la X vuelve a Documents (portal.md, "Escritorio en una página (3)"). */
export default function DocumentDetail({ enLinea }: { enLinea?: boolean }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const atras = useVolver('/documents') // vuelve a donde estaba, sin apilar la lista (portal.md, "Celular (16)")
  /* Full screen abre el visor entero; al cerrarlo vuelve a la página (portal.md, "Escritorio en una página (4)"). */
  const { completa, abrir, salir } = usePantallaCompleta()
  const volver = !enLinea ? atras : completa ? salir : () => navigate('/documents')
  const Visor = enLinea && !completa ? VisorEnLinea : DocumentViewer
  const { documentos, paciente, resolverDocumento } = usePortal()
  const doc = documentos.find((d) => d.id === id)
  const [firmar, setFirmar] = useState(false)
  const [rechazar, setRechazar] = useState(false)

  if (!doc) {
    const vacio = <EmptyState icon={FileX} title="Document not found" detail="It may have been removed by the clinic." accion={{ label: 'Back to documents', onClick: () => navigate('/documents') }} className="py-16" />
    return enLinea ? <Card className="flex h-full">{vacio}</Card> : vacio
  }

  const firmado = () => { resolverDocumento(doc.id, 'Signed'); setFirmar(false); aviso.ok('Document signed.') }
  const nota = doc.estado === 'Rejected'
    ? { title: 'You rejected this document', detail: `The clinic was notified. If it was a mistake, call ${CLINICA.telefono} and they will send it again.` }
    : doc.estado === 'Expired'
      ? { title: 'This document has expired', detail: `It can no longer be signed. Call ${CLINICA.telefono} and the clinic will send you a new one.` }
      : doc.estado === 'Pending' ? { title: 'Read the whole document before signing.', detail: undefined } : null

  return (
    <>
      <Visor
        title={doc.nombre}
        subtitle={`${doc.tipo} · ${paciente.nombre}`}
        status={<Pill tone={TONO_DOCUMENTO[doc.estado]}>{NOMBRE_ESTADO_DOC[doc.estado]}</Pill>}
        backLabel={completa ? 'Exit full screen' : 'Back to documents'}
        onBack={volver}
        onPdf={() => window.print()}
        onCompleta={abrir}
        footer={doc.estado === 'Pending' ? (
          <div className="flex gap-3 max-sm:w-full max-sm:[&>button]:flex-1 sm:ml-auto">
            <Button variant="secondary" size="md" onClick={() => setRechazar(true)}><Ban /> Reject</Button>
            <Button size="md" onClick={() => setFirmar(true)}><PenLine /> Sign document</Button>
          </div>
        ) : undefined}
      >
        {/* El aviso va sobre la hoja, con su ancho, no en la cabecera a todo lo ancho (Julián, 2026-12-02). */}
        {nota && <div className={SOBRE_HOJA}><Alert tone={doc.estado === 'Pending' ? 'info' : 'neutral'} title={nota.title}>{nota.detail}</Alert></div>}
        <DocumentHtml html={hojaDocumento(doc, paciente)} title={doc.nombre} />
      </Visor>

      {firmar && <FirmaFacil onCancel={() => setFirmar(false)} onFirmar={firmado} />}
      {rechazar && (
        <ConfirmDialog title="Reject document" tone="danger" confirmLabel="Reject" onCancel={() => setRechazar(false)}
          onConfirm={() => { resolverDocumento(doc.id, 'Rejected'); setRechazar(false); aviso.ok('Document rejected.') }}>
          Are you sure you want to reject this document?
        </ConfirmDialog>
      )}
    </>
  )
}
