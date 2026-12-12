import { CalendarPlus, ClipboardList, FileSignature, ListChecks } from 'lucide-react'
import type { Notificacion } from './notificaciones'
import { fecha, type Cuestionario, type Documento, type Plan, type Turno } from './portal'

/* Lo que el paciente tiene que hacer, para el banner global (NotificationBanner de red-clone): sale del estado real, así
   al firmar o confirmar se va solo. Primero lo que hay que firmar (Julián, 2026-12-02). Ver design-reference/portal.md. */
export function tareasDe({ documentos, turnos, planes, cuestionarios, empezado }: {
  documentos: Documento[]; turnos: Turno[]; planes: Plan[]; cuestionarios: Cuestionario[]
  /** Pasos hechos de un cuestionario, o null si ya se envió. */
  empezado: (id: string) => number | null
}): Notificacion[] {
  const base = { paciente: '', hace: 0, estado: 'unread' as const }
  return [
    ...documentos.filter((d) => d.estado === 'Pending').map((d) => ({
      ...base, id: `doc-${d.id}`, icon: FileSignature, titulo: 'Document awaiting your signature', detalle: d.nombre, accion: 'Review and sign', to: `/documents/${d.id}`,
    })),
    ...turnos.filter((t) => t.estado === 'Proposed').map((t) => ({
      ...base, id: `turno-${t.id}`, icon: CalendarPlus, titulo: 'New appointment proposed', detalle: `${t.motivo} on ${fecha(t.fecha)}, ${t.hora.replaceAll(' ', '\u00a0').replace('-', '-\u2060')} with ${t.profesional}.`, accion: 'Confirm', to: '/',
    })),
    ...planes.filter((p) => p.casos.some((c) => c.estado === 'Pending')).map((p) => ({
      ...base, id: `plan-${p.id}`, icon: ListChecks, titulo: 'Treatment plan ready to review', detalle: `${p.nombre} — ${p.casos.length} ${p.casos.length === 1 ? 'option' : 'options'} presented by ${p.profesional}.`, accion: 'Review', to: `/treatments/${p.id}`,
    })),
    ...cuestionarios.filter((q) => empezado(q.id) !== null).sort((a, b) => (empezado(b.id) ?? 0) - (empezado(a.id) ?? 0)).map((q) => ({
      ...base, id: `q-${q.id}`, icon: ClipboardList, titulo: empezado(q.id) ? 'Questionnaire in progress' : 'Questionnaire to complete', detalle: `${q.nombre} — ${q.descripcion}`, accion: empezado(q.id) ? 'Continue' : 'Start', to: `/questionnaires?q=${q.id}`,
    })),
  ]
}
