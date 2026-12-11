import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Check, Eraser, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { control } from '@/components/patients/form'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Tabs } from '@/components/ui/tabs'
import { usePortal } from '@/data/store'

/** El dibujo de la firma: dedo o mouse sobre un lienzo. */
function Lienzo({ onFirma }: { onFirma: (hay: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const trazando = useRef(false)
  const punto = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = ref.current!, r = c.getBoundingClientRect()
    return [(e.clientX - r.left) * (c.width / r.width), (e.clientY - r.top) * (c.height / r.height)] as const
  }
  const bajar = (e: PointerEvent<HTMLCanvasElement>) => {
    const ctx = ref.current!.getContext('2d')!
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f172a'
    ctx.beginPath(); ctx.moveTo(...punto(e))
    trazando.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const mover = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!trazando.current) return
    const ctx = ref.current!.getContext('2d')!
    ctx.lineTo(...punto(e)); ctx.stroke()
    onFirma(true)
  }
  /* El lienzo toma la medida con la que se ve, así el trazo no se estira (en el celular es más alto). */
  useEffect(() => { const c = ref.current!, r = c.getBoundingClientRect(); c.width = r.width * 2; c.height = r.height * 2 }, [])
  const borrar = () => { const c = ref.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); onFirma(false) }
  return (
    <div className="relative">
      <canvas
        ref={ref} width={880} height={320} aria-label="Signature pad: draw your signature"
        onPointerDown={bajar} onPointerMove={mover} onPointerUp={() => { trazando.current = false }}
        className="block h-40 w-full touch-none max-md:h-56 rounded-lg border border-dashed border-line-strong bg-surface-subtle"
      />
      <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-line-strong" />
      <Button variant="ghost" size="sm" onClick={borrar} className="absolute top-2 right-2"><Eraser /> Clear</Button>
    </div>
  )
}

/** Firmar sin volver a poner la contraseña (WCAG 3.3.8, portal.md "WCAG"): la firma dibujada o escrita, en el pop up de la app. */
export function FirmaFacil({ onCancel, onFirmar }: { onCancel: () => void; onFirmar: () => void }) {
  const { paciente } = usePortal()
  const [modo, setModo] = useState<'draw' | 'type'>('draw')
  const [dibujada, setDibujada] = useState(false)
  const [nombre, setNombre] = useState('')
  const [acepto, setAcepto] = useState(false)
  const hayFirma = modo === 'draw' ? dibujada : nombre.trim().length > 2

  return (
    <Dialog open onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="gap-4 p-5 sm:max-w-[575px]">
        <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink">
          <span className="flex size-6 items-center justify-center rounded-md border border-line"><PenLine className="size-3.5" aria-hidden /></span>
          Sign document
        </DialogTitle>
        <DialogDescription className="text-[13px] text-ink-soft">Draw your signature or type your full name.</DialogDescription>
        <div className="flex flex-col gap-3">
          <Tabs tabs={[{ value: 'draw', label: 'Draw', icon: PenLine }, { value: 'type', label: 'Type' }]} value={modo} onChange={setModo} size="sm" aria-label="How to sign" />
          {modo === 'draw' ? <Lienzo onFirma={setDibujada} /> : (
            <div className="flex flex-col gap-3">
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder={paciente.nombre} aria-label="Type your full name" className={cn(control(), 'h-9 px-3')} />
              <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface-subtle px-4">
                <span className={cn('truncate font-[cursive] text-[32px] italic', nombre ? 'text-ink' : 'text-ink-faint')}>{nombre || paciente.nombre}</span>
              </div>
            </div>
          )}
          <label className="flex items-start gap-2 text-[13px] text-ink">
            <Checkbox on={acepto} onChange={setAcepto} label="I agree to sign electronically" className="mt-0.5" />
            I agree to sign this document electronically, with the same value as my handwritten signature.
          </label>
        </div>
        <div className="flex justify-end gap-2 max-md:[&>button]:h-10 max-md:[&>button]:flex-1">
          <Button variant="secondary" onClick={onCancel}>Cancel</Button>
          <Button disabled={!hayFirma || !acepto} onClick={onFirmar}><Check /> Sign</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
