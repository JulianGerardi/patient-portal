import { Navigate, useParams } from 'react-router-dom'
import { useMedia } from '@/lib/media'
import More, { MenuPaciente } from '@/pages/More'
import PatientInfo, { DatosPaciente } from '@/pages/PatientInfo'
import MedicalHistory, { ListaHistoria, SLUG_HISTORIA } from '@/pages/MedicalHistory'

/* Celular y tablet: menú y cada pantalla por separado. Escritorio: el menú a la izquierda y lo elegido a la derecha, en la
   misma página; en /more se abre Patient information (portal.md, "Escritorio en una página (2)"). */
export default function Paciente({ vista }: { vista: 'menu' | 'info' | 'historia' }) {
  const escritorio = useMedia('(min-width: 1024px)')
  const slug = useParams().categoria ?? ''
  const categoria = SLUG_HISTORIA[slug]
  if (!escritorio) return vista === 'menu' ? <More /> : vista === 'info' ? <PatientInfo /> : <MedicalHistory />
  if (vista === 'historia' && !categoria) return <Navigate to="/more" replace />
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <h1 className="text-[24px] font-bold text-ink">Patient</h1>
      <div className="grid grid-cols-[340px_minmax(0,1fr)] items-start gap-6">
        <nav aria-label="Patient" className="sticky top-4 flex flex-col gap-6"><MenuPaciente activo={categoria ? `/more/history/${slug}` : '/more/patient'} /></nav>
        <section aria-labelledby="paciente-abierto" className="flex min-w-0 flex-col gap-6">
          <h2 id="paciente-abierto" className="text-[20px] leading-7 font-bold text-ink">{categoria ?? 'Patient information'}</h2>
          {categoria ? <ListaHistoria categoria={categoria} /> : <DatosPaciente />}
        </section>
      </div>
    </div>
  )
}
