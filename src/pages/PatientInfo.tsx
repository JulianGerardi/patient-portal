import { cn } from '@/lib/utils'
import { CAJA_ICONO } from '@/lib/estilos'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
import { COLUMNA, Card, SectionHeader } from '@/components/portal/piezas'
import { datosDe } from '@/components/portal/paciente'
import { FILA_BASE, Grupo } from '@/pages/More'
import { usePortal } from '@/data/store'

/* Patient information con el diseño de My account: todo a la izquierda, General y Contact lado a lado desde tablet (portal.md, "Celular (12)" y "Paciente (1)"). */
export default function PatientInfo() {
  return (
    <div className={cn(COLUMNA, 'flex flex-col gap-6')}>
      <SectionHeader title="Patient information" />
      <DatosPaciente />
    </div>
  )
}

/** La card del paciente y los grupos General y Contact, sin el título de la pantalla. */
export function DatosPaciente() {
  const { paciente } = usePortal()
  const { general, contacto } = datosDe(paciente)
  return (
    <>
      <Card className="flex items-center gap-3 p-4">
        <Avatar initials={inicialesDe(paciente.nombre)} size={44} />
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[16px] font-bold break-words text-ink">{paciente.nombre} <Pill tone="success" size="sm">Active</Pill></span>
          <span className="mt-0.5 block text-[12px] text-ink-muted">{paciente.edad} years · {paciente.numero}</span>
        </span>
      </Card>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        {([['General', general], ['Contact', contacto]] as const).map(([titulo, datos]) => (
          <Grupo key={titulo} titulo={titulo}>
            {datos.map(({ icon: Icon, label, value }) => (
              <li key={label} className={FILA_BASE}>
                <span className={cn(CAJA_ICONO, 'size-9 shrink-0')}><Icon className="size-[18px]" aria-hidden /></span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[12px] text-ink-muted">{label}</span>
                  <span className="font-medium break-words">{value}</span>
                </span>
              </li>
            ))}
          </Grupo>
        ))}
      </div>
    </>
  )
}
