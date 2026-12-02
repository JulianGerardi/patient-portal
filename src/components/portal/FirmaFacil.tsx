import { useRef, useState, type PointerEvent } from 'react'
import { Check, Eraser, PenLine, ScanFace, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { control } from '@/components/patients/form'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Drawer, DrawerSection } from '@/components/ui/drawer'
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
    ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f172a'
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
  const borrar = () => { const c = ref.current!; c.getContext('2d')!.clearRect(0, 0, c.width, c.height); onFirma(false) }
  return (
    <div className="relative">
      <canvas
        ref={ref} width={880} height={320} aria-label="Signature pad: draw your signature"
        onPointerDown={bajar} onPointerMove={mover} onPointerUp={() => { trazando.current = false }}
        className="block h-40 w-full touch-none rounded-lg border border-dashed border-line-strong bg-surface-subtle"
      />
      <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-8 border-b border-line-strong" />
      <Button variant="ghost" size="sm" onClick={borrar} className="absolute top-2 right-2"><Eraser /> Clear</Button>
    </div>
  )
}

/** WCAG 3.3.8 (portal.md, "WCAG"): firmar sin volver a poner la contraseña — Face ID del teléfono, o la firma dibujada o escrita. */
export function FirmaFacil({ onCancel, onFirmar }: { onCancel: () => void; onFirmar: () => void }) {
  const { paciente } = usePortal()
  const [modo, setModo] = useState<'draw' | 'type'>('draw')
  const [dibujada, setDibujada] = useState(false)
  const [nombre, setNombre] = useState('')
  const [acepto, setAcepto] = useState(false)
  const [verificando, setVerificando] = useState(false)
  const hayFirma = modo === 'draw' ? dibujada : nombre.trim().length > 2
  const faceId = () => { setVerificando(true); window.setTimeout(onFirmar, 900) }

  return (
    <Drawer
      open onClose={onCancel} title="Sign document"
      footer={<>
        <Button variant="secondary" onClick={onCancel}><X /> Cancel</Button>
        <Button disabled={!hayFirma || !acepto} onClick={onFirmar}><Check /> Sign</Button>
      </>}
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2 rounded-xl bg-brand-tint px-4 py-5 text-center">
          <Button size="lg" loading={verificando} onClick={faceId} className="w-full max-w-[280px]"><ScanFace /> {verificando ? 'Verifying…' : 'Sign with Face ID'}</Button>
          <p className="text-[12px] text-ink-muted">Uses your phone's Face ID or fingerprint. No password needed.</p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold tracking-wide text-ink-faint uppercase">
          <span className="h-px flex-1 bg-line" /> or sign by hand <span className="h-px flex-1 bg-line" />
        </div>

        <DrawerSection title="Your signature">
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
        </DrawerSection>
      </div>
    </Drawer>
  )
}
