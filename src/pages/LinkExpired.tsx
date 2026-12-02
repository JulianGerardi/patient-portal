import { CalendarDays } from 'lucide-react'
import { Card } from '@/components/portal/piezas'

/* "Patient Portal — Expired link" de Figma Platform Design (3864:277208): el link de un turno que ya no sirve. Es pública,
   llega desde el mail del turno. */
export default function LinkExpired() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-page-background p-4 sm:p-8">
      <Card className="flex min-h-[420px] w-full max-w-3xl flex-col items-center justify-center gap-2 px-6 py-16 text-center">
        <span className="flex size-10 items-center justify-center rounded-lg bg-warn-bg text-warn-fg"><CalendarDays className="size-5" /></span>
        <h1 className="mt-1 text-[15px] font-bold text-ink">Appointment link invalid</h1>
        <p className="max-w-sm text-[13px] leading-relaxed text-ink-faint">
          This appointment link is no longer valid and may not allow you to manage this visit. If you have any questions, please contact your office.
        </p>
      </Card>
    </main>
  )
}
