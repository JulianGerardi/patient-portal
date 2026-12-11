import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CalendarDays, ChevronRight, ExternalLink, Mail, MapPin, Phone, UserRound, Users, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { Card } from '@/components/portal/piezas'
import { Globo } from '@/components/ui/globo'
import { PacienteDrawer } from '@/components/portal/paciente'
import { usePortal } from '@/data/store'
import { CLINICA } from '@/data/portal'

/* Celular: la 5.ª pestaña junta lo que no entra en la barra, agrupado como el "Más" de OSDE (portal.md, "Celular (5)"). */
const FILA = 'flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left text-[14px] text-ink transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-dash-blue'

function Fila({ icon: Icon, children, detalle, fin = <ChevronRight className="size-4 text-ink-muted" aria-hidden />, ...p }:
  { icon: LucideIcon; children: ReactNode; detalle?: string; fin?: ReactNode } & ({ to: string } | { href: string; externo?: boolean } | { onClick: () => void })) {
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
  if ('to' in p) return <Link to={p.to} className={FILA}>{cuerpo}</Link>
  if ('href' in p) return <a href={p.href} className={FILA} {...(p.externo && { target: '_blank', rel: 'noreferrer' })}>{cuerpo}</a>
  return <button type="button" onClick={p.onClick} className={FILA}>{cuerpo}</button>
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-2">
      <h2 className="px-1 text-[15px] font-bold text-ink">{titulo}</h2>
      <Card className="overflow-hidden"><ul className="divide-y divide-line-soft">{children}</ul></Card>
    </section>
  )
}

export default function More() {
  const navigate = useNavigate()
  const { paciente, pacientes, notificaciones, salir } = usePortal()
  const [ver, setVer] = useState(false)
  const sinLeer = notificaciones.filter((n) => n.estado === 'unread').length
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-[24px] font-bold text-ink">More</h1>
      <Grupo titulo="My account">
        <li><Fila icon={UserRound} detalle={`${paciente.nombre} · ${paciente.numero}`} onClick={() => setVer(true)}>Patient information</Fila></li>
        <li><Fila icon={CalendarDays} detalle="Upcoming and past visits" to="/appointments">Appointments</Fila></li>
        {pacientes.length > 1 && <li><Fila icon={Users} detalle={`${pacientes.length} patients on this account`} to="/select-patient">Switch patient</Fila></li>}
        <li>
          <Fila icon={Bell} to="/notifications" fin={<><Globo n={sinLeer} texto={['unread', 'unread']} aviso sinTooltip /><ChevronRight className="size-4 text-ink-muted" aria-hidden /></>}>Notifications</Fila>
        </li>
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
      <PacienteDrawer open={ver} onClose={() => setVer(false)} />
    </div>
  )
}
