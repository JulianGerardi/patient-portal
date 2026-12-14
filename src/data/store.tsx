import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  CUESTIONARIOS, DOCUMENTOS, PACIENTES, PLANES, TURNOS, HOY,
  type Documento, type Plan, type Turno,
} from './portal'
import { NOTIFICACIONES, type EstadoNotificacion } from './notificaciones'
import { tareasDe } from './tareas'
import { ITEMS_INICIALES, type Categoria, type ClinicalItem } from './clinicalItems'

const VACIA: Record<Categoria, ClinicalItem[]> = { Allergies: [], 'Medical conditions': [], Medication: [], 'Past surgery and hospitalization': [] }

export type Respuestas = Record<string, string | string[]>
type Avance = { respuestas: Respuestas; pasosHechos: number; enviado: boolean }

function usePortalState() {
  // La sesión sobrevive a un reload para que los links directos funcionen.
  const [sesion, setSesion] = useState(() => leer('pp-sesion') === '1')
  const [pacienteId, setPacienteId] = useState(() => leer('pp-paciente') ?? PACIENTES[0].id)
  useEffect(() => { guardar('pp-sesion', sesion ? '1' : '0'); guardar('pp-paciente', pacienteId) }, [sesion, pacienteId])
  const [turnos, setTurnos] = useState(TURNOS)
  const [documentos, setDocumentos] = useState(DOCUMENTOS)
  const [planes, setPlanes] = useState(PLANES)
  // Algunos pasos ya guardados, como las tarjetas del frame de Figma.
  const [avances, setAvances] = useState<Record<string, Avance>>({
    q1: { respuestas: { cc1: 'Pain or discomfort', cc2: ['19'] }, pasosHechos: 1, enviado: false },
    q4: { respuestas: { tr1: ['19'], tr2: 'No' }, pasosHechos: 1, enviado: false },
    q2: {
      respuestas: { mc1: 'No', mc2: 'Yes', mc4: 'No', mc5: ['Father', 'Grandparent'], mc3: ['Diabetes', 'Thyroid disease'], mc6: 'Yes', mc7: 'I don\'t know', mc8: 'Yes', mc9: 'Braces',
        mc10: 'My father takes medication for blood pressure and type 2 diabetes. My grandmother had breast cancer in her sixties and lost most of her teeth to gum disease before she was 50, so I worry about my gums too.' },
      pasosHechos: 3, enviado: true,
    },
  })
  const [notis, setNotis] = useState(NOTIFICACIONES)
  const [ocultas, setOcultas] = useState<string[]>([])

  const paciente = PACIENTES.find((p) => p.id === pacienteId) ?? PACIENTES[0]
  const delPaciente = <T extends { paciente: string }>(l: T[]) => l.filter((x) => x.paciente === paciente.id)
  const pendientes = tareasDe({
    documentos: delPaciente(documentos), turnos: delPaciente(turnos), planes: delPaciente(planes), cuestionarios: delPaciente(CUESTIONARIOS),
    empezado: (id) => (avances[id]?.enviado ? null : avances[id]?.pasosHechos ?? 0),
  })

  return {
    sesion, entrar: () => setSesion(true), salir: () => setSesion(false),
    paciente, pacientes: PACIENTES, elegirPaciente: setPacienteId,

    // La historia clínica la carga el dentista: el paciente sólo la ve.
    historia: paciente.id === 'liseth' ? ITEMS_INICIALES : VACIA,

    notificaciones: delPaciente(notis),
    marcarNotis: (ids: string[], estado: EstadoNotificacion) => setNotis((l) => l.map((n) => (ids.includes(n.id) ? { ...n, estado } : n))),

    turnos: delPaciente(turnos),
    cambiarTurno: (id: string, estado: Turno['estado']) => setTurnos((l) => l.map((t) => (t.id === id ? { ...t, estado } : t))),

    documentos: delPaciente(documentos),
    resolverDocumento: (id: string, estado: Documento['estado']) =>
      setDocumentos((l) => l.map((d) => (d.id === id ? { ...d, estado, firmado: estado === 'Signed' ? HOY : undefined } : d))),

    planes: delPaciente(planes),
    decidirCaso: (planId: string, casoId: string, estado: 'Accepted' | 'Discarded') => {
      const plan = planes.find((p) => p.id === planId)
      const caso = plan?.casos.find((c) => c.id === casoId)
      if (!plan || !caso) return
      /* Aceptar un caso descarta las alternativas del mismo plan y manda su consentimiento (portal.md, "Treatment plans"). */
      setPlanes((l) => l.map((p): Plan => p.id !== planId ? p : {
        ...p, casos: p.casos.map((c) => (c.id === casoId ? { ...c, estado } : estado === 'Accepted' && c.estado === 'Pending' ? { ...c, estado: 'Discarded' } : c)),
      }))
      if (estado === 'Accepted') setDocumentos((l) => [{
        id: `consent-${casoId}`, paciente: plan.paciente, nombre: `Informed Consent · ${caso.nombre}`, tipo: 'Consent',
        creado: HOY, estado: 'Pending', profesional: plan.profesional,
      }, ...l])
    },

    /* El banner global: las tareas de ahora menos las sacadas con la X (siguen en la campana), como red-clone. */
    tareas: pendientes.filter((t) => !ocultas.includes(t.id)),
    /* Todo lo pendiente, para "Needs your attention" del Home en el celular (portal.md, "Celular (2)"). */
    pendientes,
    ocultarDelBanner: (id: string) => setOcultas((xs) => (xs.includes(id) ? xs : [...xs, id])),

    cuestionarios: delPaciente(CUESTIONARIOS),
    avance: (id: string): Avance => avances[id] ?? { respuestas: {}, pasosHechos: 0, enviado: false },
    /* WCAG 3.3.7: lo contestado se guarda mientras se escribe, sin marcar el paso como hecho. */
    guardarBorrador: (id: string, respuestas: Respuestas) => setAvances((a) => {
      const previo = a[id] ?? { respuestas: {}, pasosHechos: 0, enviado: false }
      return { ...a, [id]: { ...previo, respuestas: { ...previo.respuestas, ...respuestas } } }
    }),
    guardarPaso: (id: string, respuestas: Respuestas, paso: number, total: number) => setAvances((a) => {
      const previo = a[id] ?? { respuestas: {}, pasosHechos: 0, enviado: false }
      const pasosHechos = Math.max(previo.pasosHechos, paso + 1)
      return { ...a, [id]: { respuestas: { ...previo.respuestas, ...respuestas }, pasosHechos, enviado: pasosHechos >= total } }
    }),

  }
}

type Portal = ReturnType<typeof usePortalState>
const Ctx = createContext<Portal | null>(null)

/* Publicado como página (iframe sin origen) no hay sessionStorage: la sesión vale sólo para esa visita. */
const leer = (k: string) => { try { return sessionStorage.getItem(k) } catch { return null } }
const guardar = (k: string, v: string) => { try { sessionStorage.setItem(k, v) } catch { /* sin almacenamiento */ } }

export function PortalProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={usePortalState()}>{children}</Ctx.Provider>
}

export function usePortal() {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePortal must be used within PortalProvider')
  return v
}
