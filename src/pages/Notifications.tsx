import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarX2, CheckCheck, Eye, EyeOff, Inbox, type LucideIcon } from 'lucide-react'
import { PageTitle } from '@/components/ui/page-title'
import { BotonAtras, COLUMNA } from '@/components/portal/piezas'
import { Tabs } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { DateNav } from '@/components/ui/date-nav'
import { inRange, type DateRange } from '@/components/ui/date-filter'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { aviso } from '@/components/ui/toaster'
import { CAJA_ICONO, ICONO_SUELTO } from '@/lib/estilos'
import { cn } from '@/lib/utils'
import { fechaDe, grupoDe, haceCuanto, type EstadoNotificacion, type Notificacion as NotificacionViva } from '@/data/notificaciones'
import { usePortal } from '@/data/store'

/* Copia de red-clone pages/Notifications.tsx con el store del portal (design-reference/portal.md, "Notificaciones"). */

export type Vista = 'Inbox' | 'Unread'

const EN_VISTA: Record<Vista, (n: NotificacionViva) => boolean> = {
  Inbox: () => true,
  Unread: (n) => n.estado === 'unread',
}

export const VACIO: Record<Vista, { icon: LucideIcon; title: string; detail: string }> = {
  Inbox: { icon: Inbox, title: 'You’re all caught up', detail: 'New notifications will show up here.' },
  Unread: { icon: CheckCheck, title: 'No unread notifications', detail: 'You’ve read everything. New ones will show up here.' },
}

/* Con fechas elegidas y nada en ellas: lo dice y ofrece sacar el filtro (notifications.md, 2026-12-02). */
export const VACIO_FECHAS: Record<Vista, string> = {
  Inbox: 'No notifications on these dates',
  Unread: 'No unread notifications on these dates',
}

/* Un botón de ícono de la fila, con su nombre para el lector de pantalla y el tooltip de la app (el oscuro, como en el
   menú del paciente), que dice qué hace antes de tocarlo. */
export function Accion({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>
          <button type="button" onClick={onClick} aria-label={label} className={cn(ICONO_SUELTO, 'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-dash-blue')}>
            <Icon className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={4} className="bg-tooltip text-white">{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/* Una notificación. Sin leer: punto azul, fondo apenas azul y título en negrita; leída, texto más apagado. El ícono es
   gris en todas. Punto, ícono, título y acción van centrados en la misma línea. La acción (el ojo: leída / no leída,
   pedido de Julián 2026-10-13) aparece al pasar el mouse o al llegar con el teclado, como en Notion, con su tooltip; en
   pantallas chicas queda a la vista. */
export function FilaNotificacion({ n, onAbrir, onMarcar }: {
  n: NotificacionViva
  onAbrir: (n: NotificacionViva) => void
  onMarcar: (n: NotificacionViva, estado: EstadoNotificacion) => void
}) {
  const sinLeer = n.estado === 'unread'
  return (
    <li className={cn('group flex items-start gap-3 border-b border-line-row px-4 py-3 transition-colors last:border-b-0 hover:bg-surface-muted')}>
      {/* El centro de todo es el del ícono (36px): el punto (8px) baja 14px, el título (20px de alto) 8px y la acción (28px) 4px. */}
      <span aria-hidden className={cn('mt-3.5 size-2 shrink-0 rounded-full bg-dash-blue transition-[scale,opacity] duration-(--duracion-media) ease-fluido', !sinLeer && 'scale-0 opacity-0')} />
      <span className={cn(CAJA_ICONO, 'size-9')}>
        <n.icon className="size-4" />
      </span>
      <button type="button" onClick={() => onAbrir(n)} className="min-w-0 flex-1 rounded-sm pt-2 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-dash-blue">
        <span className={cn('block text-[13px] leading-5 text-ink', sinLeer ? 'font-semibold' : 'font-medium')}>
          {n.titulo}
          {sinLeer && <span className="sr-only"> (unread)</span>}
        </span>
        <span className={cn('mt-0.5 block text-[13px] leading-snug transition-colors duration-(--duracion-media)', sinLeer ? 'text-ink-medium' : 'text-ink-muted')}>{n.detalle}</span>
        <span className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[12px] text-ink-faint">
          <span>{haceCuanto(n.hace)}</span>
          {n.autor && <><span aria-hidden>·</span><span>{n.autor}</span></>}
          <span aria-hidden>·</span>
          <span className="font-medium text-dash-blue group-hover:underline">{n.accion}</span>
        </span>
      </button>
      <span className="mt-1 flex shrink-0 items-center sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <Accion label={sinLeer ? 'Mark as read' : 'Mark as unread'} icon={sinLeer ? Eye : EyeOff} onClick={() => onMarcar(n, sinLeer ? 'read' : 'unread')} />
      </span>
    </li>
  )
}

export default function Notifications() {
  const navigate = useNavigate()
  const { notificaciones, marcarNotis } = usePortal()
  const notis = { items: notificaciones, marcar: marcarNotis }
  const [vista, setVista] = useState<Vista>('Inbox')
  const [fechas, setFechas] = useState<DateRange | null>(null)

  /* Las fechas acotan todo lo de abajo: los números de las pestañas, la lista y las acciones en lote. */
  const delRango = notis.items.filter((n) => !fechas || inRange(fechaDe(n.hace), fechas))
  const visibles = [...delRango].sort((a, b) => a.hace - b.hace).filter(EN_VISTA[vista])
  const cuenta = (v: Vista) => delRango.filter(EN_VISTA[v]).length
  const sinLeer = delRango.filter((n) => n.estado === 'unread')
  /* El punto del calendario: días con algo en la pestaña abierta. */
  const diasConNotis = notis.items.filter(EN_VISTA[vista]).map((n) => fechaDe(n.hace))
  /* Grupos en el orden en que aparecen (la lista ya va de la más nueva a la más vieja). */
  const grupos = visibles.reduce<{ titulo: string; items: NotificacionViva[] }[]>((acc, n) => {
    const titulo = grupoDe(n.hace)
    if (acc.at(-1)?.titulo === titulo) acc.at(-1)!.items.push(n)
    else acc.push({ titulo, items: [n] })
    return acc
  }, [])

  /* Mark all as read avisa con Undo, que las vuelve a dejar sin leer. */
  const marcarTodas = () => {
    const ids = sinLeer.map((n) => n.id)
    notis.marcar(ids, 'read')
    aviso.ok(`${ids.length} notification${ids.length === 1 ? '' : 's'} marked as read.`, { label: 'Undo', onClick: () => notis.marcar(ids, 'unread') })
  }

  const abrir = (n: NotificacionViva) => {
    notis.marcar([n.id], 'read')
    navigate(n.to)
  }

  /* Portal: una columna centrada, como las demás pantallas de lista (portal.md, "Igualar (3)"). */
  return (
    <div className={COLUMNA}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Portal: la flecha para volver (portal.md, "Celular (8)"). */}
        <span className="flex items-center gap-1"><BotonAtras /><PageTitle>Notifications</PageTitle></span>
        {/* Sin menú ⋮: sólo tenía acciones de archivar (notifications.md, 2026-10-13). */}
        <Button variant="secondary" size="md" disabled={!sinLeer.length} onClick={marcarTodas}>
          <CheckCheck /> Mark all as read
        </Button>
      </div>

      {/* Pestañas y fecha en la misma fila; la fecha es la DateNav del Dashboard y Scheduling (notifications.md, 2026-12-02). */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          aria-label="Filter notifications"
          tabs={(['Inbox', 'Unread'] as const).map((v) => ({ value: v, count: cuenta(v) }))}
          value={vista}
          onChange={setVista}
        />
        <DateNav rango value={fechas?.from ?? null} hasta={fechas?.to} onChange={(from, to) => setFechas({ from, to: to ?? from })} onClear={() => setFechas(null)} vacio="All dates" marked={diasConNotis} label="Filter notifications by date" />
      </div>

      <section aria-label={`${vista} notifications`} className="mt-4 overflow-hidden rounded-lg bg-surface shadow-panel">
        {grupos.length ? (
          grupos.map((g) => (
            <div key={g.titulo}>
              <h2 className="border-b border-line-row bg-surface-subtle px-4 py-2 text-[11px] font-semibold tracking-[0.06em] text-ink-muted uppercase">{g.titulo}</h2>
              <ul className="revelar-items m-0 list-none p-0">
                {g.items.map((n) => (
                  <FilaNotificacion key={n.id} n={n} onAbrir={abrir} onMarcar={(x, estado) => notis.marcar([x.id], estado)} />
                ))}
              </ul>
            </div>
          ))
        ) : fechas ? (
          <EmptyState
            className="py-14"
            icon={CalendarX2}
            title={VACIO_FECHAS[vista]}
            detail="Pick other dates, or clear them to see everything."
            accion={{ label: 'Clear dates', onClick: () => setFechas(null) }}
          />
        ) : (
          <EmptyState className="py-14" {...VACIO[vista]} />
        )}
      </section>
    </div>
  )
}
