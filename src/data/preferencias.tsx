import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/* Preferencias del paciente y barra de revisión (design-reference/portal.md, "WCAG"). */
export type Ajustes = { contraste: 'auto' | 'alto'; texto: 'normal' | 'grande'; idioma: 'en' | 'es' }
export type Revision = 'paciente' | 'contraste' | 'grande' | 'lector'

/** La barra de arriba es para el equipo: simula los ajustes del dispositivo del paciente y muestra la vista del lector. */
export const REVISIONES: { id: Revision; tab: string; detalle: string }[] = [
  { id: 'paciente', tab: 'Patient view', detalle: 'What every patient sees: WCAG 2.2 AA, with the checklist, autosave, easy sign and help built in. Display settings live in the avatar menu.' },
  { id: 'contraste', tab: 'Device: high contrast', detalle: 'Simulates "Increase contrast" on iOS / Android (prefers-contrast). The portal switches on its own: SC 1.4.6, 1.4.11, 2.4.13.' },
  { id: 'grande', tab: 'Setting: large text', detalle: 'What a patient gets with Display settings › Text size › Large: SC 1.4.4, 1.4.12, 2.5.5.' },
  { id: 'lector', tab: 'Screen reader view', detalle: 'For the team only: landmarks, headings and tab order. Press Tab to hear each control.' },
]

const leerJson = <T,>(clave: string, base: T): T => {
  try { return { ...base, ...JSON.parse(localStorage.getItem(clave) ?? '{}') } } catch { return base }
}
const guardar = (clave: string, v: unknown) => { try { localStorage.setItem(clave, typeof v === 'string' ? v : JSON.stringify(v)) } catch { /* sin almacenamiento */ } }
const leerRevision = (): Revision => {
  try { const v = localStorage.getItem('pp-revision') as Revision; return REVISIONES.some((r) => r.id === v) ? v : 'paciente' } catch { return 'paciente' }
}

type Estado = {
  ajustes: Ajustes; setAjuste: <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => void
  revision: Revision; setRevision: (r: Revision) => void
}
const BASE: Ajustes = { contraste: 'auto', texto: 'normal', idioma: 'en' }
const Ctx = createContext<Estado>({ ajustes: BASE, setAjuste: () => {}, revision: 'paciente', setRevision: () => {} })

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [ajustes, setAjustes] = useState<Ajustes>(() => leerJson('pp-ajustes', BASE))
  const [revision, setRevision] = useState<Revision>(leerRevision)
  useEffect(() => guardar('pp-ajustes', ajustes), [ajustes])
  useEffect(() => guardar('pp-revision', revision), [revision])
  const setAjuste = <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => setAjustes((a) => ({ ...a, [k]: v }))
  return <Ctx.Provider value={{ ajustes, setAjuste, revision, setRevision }}>{children}</Ctx.Provider>
}

export const usePreferencias = () => useContext(Ctx)
