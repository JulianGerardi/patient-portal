import { useState } from 'react'
import { Eye, EyeOff, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { FieldLabel, control } from '@/components/patients/form'

/* Login to Sign Document de red-clone (pages/ClinicalNote.tsx, FirmarDialog sin el addendum): el usuario y la contraseña
   otra vez, por seguridad. Sign se habilita con los dos. */
export function FirmarDialog({ onCancel, onFirmar }: { onCancel: () => void; onFirmar: () => void }) {
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const listo = !!email.trim() && !!clave
  return (
    <Dialog open onOpenChange={(v) => !v && onCancel()}>
      <DialogContent className="gap-4 p-5 sm:max-w-[575px]">
        <DialogTitle className="flex items-center gap-2 text-base font-bold text-ink">
          <span className="flex size-6 items-center justify-center rounded-md border border-line"><PenLine className="size-3.5" aria-hidden /></span>
          Login to sign document
        </DialogTitle>
        <DialogDescription className="text-[13px] text-ink-soft">
          For security and legal purposes, please re-enter your credentials to sign this document electronically.
        </DialogDescription>
        <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (listo) onFirmar() }}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <FieldLabel>Email</FieldLabel>
              <input type="email" autoComplete="username" placeholder="example@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={cn(control(), 'h-9 px-3')} />
            </label>
            <label className="flex flex-col gap-2">
              <FieldLabel>Password</FieldLabel>
              <span className="relative">
                <input type={ver ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter password" value={clave} onChange={(e) => setClave(e.target.value)} className={cn(control(), 'h-9 pr-9 pl-3')} />
                <button type="button" onClick={() => setVer(!ver)} aria-label={ver ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 flex w-9 items-center justify-center text-ink-muted hover:text-ink">
                  {ver ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={!listo}>Sign</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
