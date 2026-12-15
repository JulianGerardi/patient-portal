import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, ExternalLink, Mail, MapPin, Phone, UserRound, Users, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { COLUMNA, Card } from '@/components/portal/piezas'
import { Globo } from '@/components/ui/globo'
import { CLINICAL } from '@/components/portal/paciente'
import { ICONO_CATEGORIA } from '@/data/clinicalItems'
import { slugDe } from '@/pages/MedicalHistory'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'

/* Celular: el círculo Patient del medio de la barra, el menú agrupado como el "Más" de OSDE (portal.md, "Celular (5)" y "Celular (12)"). */
/** Las filas y grupos de My account; Patient information usa los mismos (portal.md, "Celular (12)" y "Paciente (1)"). */
export const FILA_BASE = 'flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] text-ink'
const FILA = 'flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dash-blue'

function Fila({ icon: Icon, children, detalle, activo, fin = <ChevronRight className="size-4 text-ink-muted" aria-hidden />, ...p }:
  { icon: LucideIcon; children: ReactNode; detalle?: string; activo?: boolean; fin?: ReactNode } & ({ to: string; state?: unknown } | { href: string; externo?: boolean } | { onClick: () => void })) {
  const cuerpo = (
    <>
      <span className={cn(CAJA_ICONO, 'size-9 shrink-0')}><Icon className="size-[18px]" aria-hidden /></span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">{children}</span>
        {detalle && <span className="truncate text-[12px] text-ink-muted">{detalle}</span>}
      </span>
      {fin}
    </>
  )
  if ('to' in p) return <Link to={p.to} state={p.state} aria-current={activo ? 'page' : undefined} className={cn(FILA, activo && 'bg-dash-count-bg hover:bg-dash-count-bg')}>{cuerpo}</Link>
  if ('href' in p) return <a href={p.href} className={FILA} {...(p.externo && { target: '_blank', rel: 'noreferrer' })}>{cuerpo}</a>
  return <button type="button" onClick={p.onClick} className={FILA}>{cuerpo}</button>
}

export function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-2">
      <h2 className="px-1 text-[15px] font-bold text-ink">{titulo}</h2>
      <Card className="overflow-hidden"><ul className="divide-y divide-line-soft">{children}</ul></Card>
    </section>
  )
}

export default function More() {
  return (
    <div className={`${COLUMNA} flex flex-col gap-6`}>
      <h1 className="text-[24px] font-bold text-ink">Patient</h1>
      <MenuPaciente />
    </div>
  )
}

/** My account, Your clinic y Log out; en escritorio queda a la izquierda con la fila abierta resaltada (portal.md, "Escritorio en una página (2)"). */
export function MenuPaciente({ activo }: { activo?: string }) {
  const navigate = useNavigate()
  const { paciente, pacientes, historia, salir } = usePortal()
  return (
    <>
      <Grupo titulo="My account">
        <li><Fila icon={UserRound} detalle={`${paciente.nombre} · ${paciente.numero}`} to="/more/patient" activo={activo === '/more/patient'}>Patient information</Fila></li>
        {pacientes.length > 1 && <li><Fila icon={Users} detalle={`${pacientes.length} patients on this account`} to="/select-patient" state={{ cambiar: true }}>Switch patient</Fila></li>}
        <li>
          <Fila icon={Bell} to="/notifications">Notifications</Fila>
        </li>
        {/* La historia clínica como filas de My account; cada una abre su pantalla (portal.md, "Celular (13)" y "(14)"). */}
        {CLINICAL.map((c) => (
          <li key={c}>
            <Fila icon={ICONO_CATEGORIA[c]} to={`/more/history/${slugDe(c)}`} activo={activo === `/more/history/${slugDe(c)}`}
              detalle={historia[c].length ? historia[c].map((it) => it.name).join(', ') : 'Nothing recorded'}
>
              {/* La cantidad no baja sola de renglón: va pegada a la última palabra (portal.md, "Celular (21)"). */}
              {c.slice(0, c.lastIndexOf(' ') + 1)}<span className="whitespace-nowrap">{c.slice(c.lastIndexOf(' ') + 1)} <Globo n={historia[c].length} texto={['item on record', 'items on record']} sinTooltip /></span>
            </Fila>
          </li>
        ))}
      </Grupo>
      <Grupo titulo="Your clinic">
        <li><Fila icon={Phone} detalle={CLINICA.telefono} href={`tel:${CLINICA.telefono.replace(/\D/g, '')}`}>Call {CLINICA.nombre}</Fila></li>
        <li>
          <Fila icon={MapPin} detalle={CLINICA.direccion} href={`https://maps.google.com/?q=${encodeURIComponent(CLINICA.direccion)}`} externo
            fin={<ExternalLink className="size-4 text-ink-muted" aria-label="Opens in a new tab" />}>Directions</Fila>
        </li>
        <li><Fila icon={Mail} detalle={CLINICA.email} href={`mailto:${CLINICA.email}`}>Email the clinic</Fila></li>
      </Grupo>
      <div className="flex flex-col items-center gap-2 pt-2">
        <button type="button" onClick={() => { salir(); navigate('/login') }} className="min-h-6 text-[13px] font-semibold text-dash-blue underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-dash-blue">Log out</button>
        <p className="text-[11px] text-ink-muted">Patient Portal · Confidentally</p>
      </div>
    </>
  )
}
