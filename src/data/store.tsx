import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import {
  CUESTIONARIOS, DOCUMENTOS, HISTORIA, PACIENTES, PLANES, TURNOS, HOY,
  type Categoria, type Documento, type ItemClinico, type Plan, type Turno,
} from './portal'

export type Respuestas = Record<string, string | string[]>
type Avance = { respuestas: Respuestas; pasosHechos: number; enviado: boolean }

function usePortalState() {
  // La sesión sobrevive a un reload para que los links directos funcionen.
  const [sesion, setSesion] = useState(() => sessionStorage.getItem('pp-sesion') === '1')
  const [pacienteId, setPacienteId] = useState(() => sessionStorage.getItem('pp-paciente') ?? PACIENTES[0].id)
  useEffect(() => { sessionStorage.setItem('pp-sesion', sesion ? '1' : '0'); sessionStorage.setItem('pp-paciente', pacienteId) }, [sesion, pacienteId])
  const [historia, setHistoria] = useState(HISTORIA)
  const [turnos, setTurnos] = useState(TURNOS)
  const [documentos, setDocumentos] = useState(DOCUMENTOS)
  const [planes, setPlanes] = useState(PLANES)
  const [avances, setAvances] = useState<Record<string, Avance>>({})
  const [firma, setFirma] = useState<string | null>(null)

  const paciente = PACIENTES.find((p) => p.id === pacienteId) ?? PACIENTES[0]
  const delPaciente = <T extends { paciente: string }>(l: T[]) => l.filter((x) => x.paciente === paciente.id)

  return {
    sesion, entrar: () => setSesion(true), salir: () => setSesion(false),
    paciente, pacientes: PACIENTES, elegirPaciente: setPacienteId,

    historia: historia[paciente.id],
    guardarItem: (cat: Categoria, it: ItemClinico) => setHistoria((h) => {
      const lista = h[paciente.id][cat]
      const nueva = lista.some((x) => x.id === it.id) ? lista.map((x) => (x.id === it.id ? it : x)) : [...lista, it]
      return { ...h, [paciente.id]: { ...h[paciente.id], [cat]: nueva } }
    }),
    borrarItem: (cat: Categoria, id: string) => setHistoria((h) => ({
      ...h, [paciente.id]: { ...h[paciente.id], [cat]: h[paciente.id][cat].filter((x) => x.id !== id) },
    })),
    restaurarItem: (cat: Categoria, it: ItemClinico, i: number) => setHistoria((h) => {
      const l = h[paciente.id][cat]
      return { ...h, [paciente.id]: { ...h[paciente.id], [cat]: [...l.slice(0, i), it, ...l.slice(i)] } }
    }),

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

    cuestionarios: delPaciente(CUESTIONARIOS),
    avance: (id: string): Avance => avances[id] ?? { respuestas: {}, pasosHechos: 0, enviado: false },
    guardarPaso: (id: string, respuestas: Respuestas, paso: number, total: number) => setAvances((a) => {
      const previo = a[id] ?? { respuestas: {}, pasosHechos: 0, enviado: false }
      const pasosHechos = Math.max(previo.pasosHechos, paso + 1)
      return { ...a, [id]: { respuestas: { ...previo.respuestas, ...respuestas }, pasosHechos, enviado: pasosHechos >= total } }
    }),

    firma, adoptarFirma: setFirma,
  }
}

type Portal = ReturnType<typeof usePortalState>
const Ctx = createContext<Portal | null>(null)

export function PortalProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={usePortalState()}>{children}</Ctx.Provider>
}

export function usePortal() {
  const v = useContext(Ctx)
  if (!v) throw new Error('usePortal must be used within PortalProvider')
  return v
}

/** Lo que el paciente tiene por hacer: alimenta la campana y el resumen del Overview. */
export function usePendientes() {
  const p = usePortal()
  const docs = p.documentos.filter((d) => d.estado === 'Pending')
  const turnos = p.turnos.filter((t) => t.estado === 'Unconfirmed' && t.fecha >= HOY)
  const planes = p.planes.filter((pl) => pl.casos.some((c) => c.estado === 'Pending'))
  const cuestionarios = p.cuestionarios.filter((q) => !p.avance(q.id).enviado)
  return { docs, turnos, planes, cuestionarios, total: docs.length + turnos.length + planes.length + cuestionarios.length }
}
