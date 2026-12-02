import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, PartyPopper } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Pill } from '@/components/ui/pill'
import { aviso } from '@/components/ui/toaster'
import { Panel, TITULO_PEGADO } from '@/components/dashboard/primitives'
import { BarraAvance, InnerCard } from '@/components/portal/piezas'
import { usePortal } from '@/data/store'
import { HOY, diaSemana, fecha } from '@/data/portal'

type Paso = { id: string; texto: string; meta: string; hecho: boolean; accion?: ReactNode }

/** WCAG 3.3.2 (portal.md, "WCAG"): lo que hay que hacer antes del próximo turno, en una lista con avance (como el eCheck-In de MyChart). */
export function AntesDeLaVisita() {
  const p = usePortal()
  const navigate = useNavigate()
  const turno = p.turnos.filter((t) => t.fecha >= HOY && (t.estado === 'Proposed' || t.estado === 'Booked')).sort((a, b) => a.fecha.localeCompare(b.fecha))[0]
  if (!turno) return null

  const dias = Math.round((Date.parse(turno.fecha) - Date.parse(HOY)) / 864e5)
  const pasos: Paso[] = [
    {
      id: turno.id, texto: turno.estado === 'Booked' ? 'Appointment confirmed' : 'Confirm your appointment', meta: 'So the clinic keeps your spot',
      hecho: turno.estado === 'Booked',
      accion: <Button size="sm" onClick={() => { p.cambiarTurno(turno.id, 'Booked'); aviso.ok('The appointment has been successfully confirmed.') }}>Confirm</Button>,
    },
    ...p.cuestionarios.filter((q) => q.vence && q.vence <= turno.fecha).map((q): Paso => {
      const av = p.avance(q.id)
      return {
        id: q.id, texto: q.nombre, meta: av.enviado ? 'Questionnaire submitted' : `Questionnaire · ${q.minutos} min`, hecho: av.enviado,
        accion: <Button size="sm" onClick={() => navigate(`/questionnaires?q=${q.id}`)}>{av.pasosHechos ? 'Continue' : 'Start'}</Button>,
      }
    }),
    ...p.documentos.filter((d) => d.vence && d.vence <= turno.fecha).map((d): Paso => ({
      id: d.id, texto: d.nombre, meta: d.estado === 'Signed' ? 'Document signed' : 'Document to sign', hecho: d.estado === 'Signed',
      accion: <Button size="sm" onClick={() => navigate(`/documents/${d.id}`)}>Sign</Button>,
    })),
  ]
  const hechos = pasos.filter((x) => x.hecho).length
  const listo = hechos === pasos.length

  return (
    <Panel
      title="Before your visit"
      controls={<Pill tone={listo ? 'success' : dias <= 7 ? 'warning' : 'info'}>{listo ? 'All set' : dias === 0 ? 'Today' : dias === 1 ? 'Tomorrow' : `In ${dias} days`}</Pill>}
      className={TITULO_PEGADO} bodyClassName="gap-3 pt-0"
    >
      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <p className="min-w-0 flex-1 text-[13px] text-ink-muted">
          <span className="font-semibold text-ink">{turno.motivo}</span> · {diaSemana(turno.fecha)}, {fecha(turno.fecha)} · {turno.hora} with {turno.profesional}
        </p>
        <span className="w-full sm:w-56">
          <BarraAvance valor={Math.round((hechos / pasos.length) * 100)} label="Before your visit progress" />
          <span className="mt-1.5 block text-[11px] text-ink-faint">{hechos} of {pasos.length} done</span>
        </span>
      </div>
      {listo ? (
        <InnerCard className="flex items-center gap-3 p-3 text-[13px] text-ink">
          <span className="flex size-8 items-center justify-center rounded-full bg-dash-ok-bg text-dash-ok-fg"><PartyPopper className="size-4" /></span>
          You're all set. See you on {fecha(turno.fecha).replace(/, \d{4}$/, '')}!
        </InnerCard>
      ) : (
        <ol className="grid grid-cols-1 gap-2 lg:grid-cols-2">
          {pasos.map((x, i) => (
            <li key={x.id} className="min-w-0">
              <InnerCard className="flex items-center gap-3 p-3">
                <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold', x.hecho ? 'bg-dash-ok-bg text-dash-ok-fg' : 'bg-surface-muted text-ink-muted')}>
                  {x.hecho ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className={cn('block truncate text-[13px] font-semibold', x.hecho ? 'text-ink-muted' : 'text-ink')}>{x.texto}</span>
                  <span className="block text-[11px] text-ink-muted">{x.meta}</span>
                </span>
                {!x.hecho && x.accion}
              </InnerCard>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}
