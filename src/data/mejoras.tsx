import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/* Las mejoras del research (design-reference/portal.md, "Research"): cada una se prende desde su pestaña para compararla
   con el portal actual; "All" las prende juntas. */
export type IdMejora = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'
export type Vista = 'actual' | 'todas' | IdMejora

export const MEJORAS: { id: IdMejora; tab: string; detalle: string; ruta: string }[] = [
  { id: 'A', tab: 'Due dates', detalle: 'Due dates on questionnaires and documents, most urgent first.', ruta: '/questionnaires' },
  { id: 'B', tab: 'Autosave', detalle: 'Answers save while you type: leave mid-step and nothing is lost.', ruta: '/questionnaires?q=q1' },
  { id: 'C', tab: 'Larger text', detalle: 'Bigger text on phones (2 px more across the portal). Try it at phone width.', ruta: '/' },
  { id: 'D', tab: 'Calendar & map', detalle: 'Add to calendar and Get directions on each appointment.', ruta: '/' },
  { id: 'E', tab: 'Before your visit', detalle: 'Everything due before the next appointment in one checklist.', ruta: '/' },
  { id: 'F', tab: 'Easy sign', detalle: 'Sign with Face ID, by drawing or typing your name, without the password.', ruta: '/documents/d1' },
  { id: 'G', tab: 'Compare options', detalle: 'Treatment options side by side, and declining asks for a signature.', ruta: '/treatments/p1' },
  { id: 'H', tab: 'Español', detalle: 'The portal in Spanish, with the EN / ES switch in the top bar.', ruta: '/' },
]

const CLAVE = 'pp-mejora'
const leer = (): Vista => { try { return (localStorage.getItem(CLAVE) as Vista) || 'actual' } catch { return 'actual' } }

type Estado = { vista: Vista; setVista: (v: Vista) => void; espanol: boolean; setEspanol: (v: boolean) => void }
const Ctx = createContext<Estado>({ vista: 'actual', setVista: () => {}, espanol: true, setEspanol: () => {} })

export function MejorasProvider({ children }: { children: ReactNode }) {
  const [vista, setVista] = useState<Vista>(leer)
  /* Mejora H: el EN / ES del topbar. */
  const [espanol, setEspanol] = useState(true)
  useEffect(() => { try { localStorage.setItem(CLAVE, vista) } catch { /* sin almacenamiento */ } }, [vista])
  return <Ctx.Provider value={{ vista, setVista, espanol, setEspanol }}>{children}</Ctx.Provider>
}

export const useVista = () => useContext(Ctx)

/** ¿Está prendida esta mejora? */
export function useMejora(id: IdMejora) {
  const { vista } = useContext(Ctx)
  return vista === 'todas' || vista === id
}
