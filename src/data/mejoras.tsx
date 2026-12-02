import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/* Las propuestas de accesibilidad (design-reference/portal.md, "WCAG"): cada una se prende desde su pestaña para
   compararla con el portal actual; "All" las prende juntas. */
export type IdPropuesta = 'contraste' | 'grande' | 'simple' | 'lector'
export type Vista = 'actual' | 'todas' | IdPropuesta

export const PROPUESTAS: { id: IdPropuesta; n: number; tab: string; criterios: string; detalle: string; ruta: string }[] = [
  { id: 'contraste', n: 1, tab: 'High contrast', criterios: '1.4.6 · 1.4.11 · 1.4.1 · 2.4.13', detalle: 'Text at 7:1 (AAA), solid borders instead of shadows, underlined links and a thick yellow and black focus ring.', ruta: '/' },
  { id: 'grande', n: 2, tab: 'Large & touch', criterios: '1.4.4 · 1.4.12 · 2.5.5', detalle: 'Text 3 px bigger on every screen, 1.5 line height and 44 px targets for every button and link.', ruta: '/' },
  { id: 'simple', n: 3, tab: 'Easy read', criterios: '3.3.7 · 3.3.8 · 3.2.6 · 3.3.2', detalle: 'One checklist before the visit, clear due dates, autosave, sign without a password, help always in the same place, options side by side and Spanish.', ruta: '/' },
  { id: 'lector', n: 4, tab: 'Screen reader view', criterios: '1.3.1 · 2.4.1 · 2.4.3 · 4.1.2', detalle: 'Draws what a screen reader hears: landmarks, headings and tab order. Press Tab to hear each control.', ruta: '/' },
]

const CLAVE = 'pp-propuesta'
const VALIDAS: Vista[] = ['actual', 'todas', ...PROPUESTAS.map((p) => p.id)]
const leer = (): Vista => {
  try { const v = localStorage.getItem(CLAVE) as Vista; return VALIDAS.includes(v) ? v : 'actual' } catch { return 'actual' }
}

type Estado = { vista: Vista; setVista: (v: Vista) => void; espanol: boolean; setEspanol: (v: boolean) => void }
const Ctx = createContext<Estado>({ vista: 'actual', setVista: () => {}, espanol: false, setEspanol: () => {} })

export function MejorasProvider({ children }: { children: ReactNode }) {
  const [vista, setVista] = useState<Vista>(leer)
  /* Easy read: el EN / ES del topbar. */
  const [espanol, setEspanol] = useState(false)
  useEffect(() => { try { localStorage.setItem(CLAVE, vista) } catch { /* sin almacenamiento */ } }, [vista])
  return <Ctx.Provider value={{ vista, setVista, espanol, setEspanol }}>{children}</Ctx.Provider>
}

export const useVista = () => useContext(Ctx)

/** ¿Está prendida esta propuesta? */
export function useMejora(id: IdPropuesta) {
  const { vista } = useContext(Ctx)
  return vista === 'todas' || vista === id
}
