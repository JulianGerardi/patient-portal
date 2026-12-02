import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import { aviso } from '@/components/ui/toaster'
import { usePortal } from '@/data/store'
import { HOY, fecha, type Turno } from '@/data/portal'

/** Confirmar y cancelar un turno, con los textos del portal real (portal.md, "Appointments"). */
export function useAccionesTurno() {
  const { cambiarTurno } = usePortal()
  const [cancelar, setCancelar] = useState<Turno | null>(null)
  const [confirmando, setConfirmando] = useState<string | null>(null)

  const confirmar = (t: Turno) => {
    setConfirmando(t.id)
    window.setTimeout(() => {
      cambiarTurno(t.id, 'Confirmed')
      setConfirmando(null)
      aviso.ok(`Appointment confirmed · ${fecha(t.fecha)}, ${t.hora.split(' - ')[0]}`)
    }, 450)
  }

  const botones = (t: Turno) => {
    const futuro = t.fecha >= HOY
    if (!futuro || (t.estado !== 'Unconfirmed' && t.estado !== 'Confirmed')) return undefined
    return (
      <>
        <Button variant="secondary" size="sm" onClick={() => setCancelar(t)} className="hover:text-dash-bad-fg"><X /> Cancel</Button>
        {t.estado === 'Unconfirmed' && (
          <Button size="sm" loading={confirmando === t.id} onClick={() => confirmar(t)}><Check /> Confirm</Button>
        )}
      </>
    )
  }

  const dialogo = cancelar && (
    <ConfirmDialog
      title="Cancel appointment?"
      tone="danger"
      confirmLabel="Yes, cancel"
      cancelLabel="Keep appointment"
      onCancel={() => setCancelar(null)}
      onConfirm={() => {
        cambiarTurno(cancelar.id, 'Cancelled')
        aviso.ok('Appointment cancelled. The clinic has been notified.')
        setCancelar(null)
      }}
    >
      {cancelar.motivo} on {fecha(cancelar.fecha)} at {cancelar.hora.split(' - ')[0]} will be cancelled. This can&apos;t be undone: to come back, call the clinic for a new time.
    </ConfirmDialog>
  )

  return { botones, dialogo }
}
