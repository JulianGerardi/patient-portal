import type { LucideIcon } from 'lucide-react'
import { CalendarCheck, CalendarPlus, ClipboardList, FileCheck2, FileSignature, ListChecks, Send } from 'lucide-react'

/* Las notificaciones del paciente con la lógica de red-clone (Inbox de Notion: sin leer / leída); los avisos son los que
   el original manda por mail y la campana ("Review and sign"). Helpers copiados de red-clone data/notificaciones.ts. */

export type EstadoNotificacion = 'unread' | 'read'

export type Notificacion = {
  id: string
  paciente: string
  titulo: string
  detalle: string
  accion: string
  to: string
  icon: LucideIcon
  /** Hace cuántos minutos llegó. */
  hace: number
  estado: EstadoNotificacion
  autor?: string
}

const HORA = 60
const DIA = 24 * HORA

export const NOTIFICACIONES: Notificacion[] = [
  { id: 'n1', paciente: 'liseth', titulo: 'Document awaiting your signature', detalle: 'Medical History Update — review and sign it before your next visit.', accion: 'Review and sign', to: '/documents/d2', icon: FileSignature, hace: 3 * HORA, estado: 'unread', autor: 'Front desk' },
  { id: 'n2', paciente: 'liseth', titulo: 'New appointment proposed', detalle: 'Implant consultation on Dec 9, 10:00 AM with Dr. Elena Martinez.', accion: 'Confirm', to: '/', icon: CalendarPlus, hace: 20 * HORA, estado: 'unread', autor: 'Front desk' },
  { id: 'n3', paciente: 'liseth', titulo: 'Questionnaire to complete', detalle: 'Chief Complaint — please fill it in before your appointment.', accion: 'Start', to: '/questionnaires?q=q1', icon: ClipboardList, hace: 26 * HORA, estado: 'unread' },
  { id: 'n4', paciente: 'liseth', titulo: 'Treatment plan ready to review', detalle: 'Implant restoration — 2 options presented by Dr. Elena Martinez.', accion: 'Review', to: '/treatments/p1', icon: ListChecks, hace: 13 * DIA, estado: 'unread', autor: 'Dr. Elena Martinez' },
  { id: 'n5', paciente: 'liseth', titulo: 'Document awaiting your signature', detalle: 'Clinical Note · Comprehensive exam.', accion: 'Review and sign', to: '/documents/d1', icon: FileSignature, hace: 18 * DIA, estado: 'read', autor: 'Dr. Elena Martinez' },
  { id: 'n6', paciente: 'liseth', titulo: 'Referral sent', detalle: 'You were referred to Dr. Paul Navarro, oral surgeon.', accion: 'View', to: '/', icon: Send, hace: 12 * DIA, estado: 'read', autor: 'Dr. Elena Martinez' },
  { id: 'n7', paciente: 'liseth', titulo: 'Appointment confirmed', detalle: 'Routine cleaning on Jan 14, 9:30 AM with Dr. Emily Chen.', accion: 'View', to: '/', icon: CalendarCheck, hace: 25 * DIA, estado: 'read' },
  { id: 'n8', paciente: 'liseth', titulo: 'Document signed', detalle: 'Informed Consent · Scaling and root planing.', accion: 'View', to: '/documents/d7', icon: FileCheck2, hace: 113 * DIA, estado: 'read' },
  { id: 'n9', paciente: 'mateo', titulo: 'Document awaiting your signature', detalle: 'Consent for treatment of a minor.', accion: 'Review and sign', to: '/documents/d6', icon: FileSignature, hace: 4 * DIA, estado: 'unread', autor: 'Front desk' },
  { id: 'n10', paciente: 'mateo', titulo: 'New appointment proposed', detalle: 'Pediatric check-up on Dec 18, 4:00 PM with Dr. Emily Chen.', accion: 'Confirm', to: '/', icon: CalendarPlus, hace: 2 * DIA, estado: 'unread', autor: 'Front desk' },
]

export const fechaDe = (minutos: number) => new Date(Date.now() - minutos * 60_000)

export function diasAtras(minutos: number): number {
  const f = fechaDe(minutos)
  const hoy = new Date()
  return Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime() - new Date(f.getFullYear(), f.getMonth(), f.getDate()).getTime()) / (DIA * 60_000))
}

export function haceCuanto(minutos: number): string {
  if (minutos < 1) return 'Just now'
  if (minutos < HORA) return `${Math.round(minutos)}m ago`
  if (minutos < DIA) return `${Math.floor(minutos / HORA)}h ago`
  const dias = diasAtras(minutos)
  if (dias <= 1) return 'Yesterday'
  if (dias < 7) return `${dias}d ago`
  return fechaDe(minutos).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function grupoDe(minutos: number): string {
  const dias = diasAtras(minutos)
  if (dias === 0) return 'Today'
  if (dias === 1) return 'Yesterday'
  if (dias < 7) return 'This week'
  const f = fechaDe(minutos)
  const hoy = new Date()
  if (f.getFullYear() === hoy.getFullYear() && f.getMonth() === hoy.getMonth()) return 'Earlier this month'
  return f.toLocaleDateString('en-US', { month: 'long', year: f.getFullYear() === hoy.getFullYear() ? undefined : 'numeric' })
}
