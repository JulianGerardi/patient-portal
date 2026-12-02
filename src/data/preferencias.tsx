import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/* Preferencias del paciente: Display settings del menú del avatar (design-reference/portal.md, "WCAG"). */
export type Ajustes = { contraste: 'auto' | 'alto'; texto: 'normal' | 'grande'; idioma: 'en' | 'es' }

const BASE: Ajustes = { contraste: 'auto', texto: 'normal', idioma: 'en' }
const leer = (): Ajustes => { try { return { ...BASE, ...JSON.parse(localStorage.getItem('pp-ajustes') ?? '{}') } } catch { return BASE } }

type Estado = { ajustes: Ajustes; setAjuste: <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => void }
const Ctx = createContext<Estado>({ ajustes: BASE, setAjuste: () => {} })

export function PreferenciasProvider({ children }: { children: ReactNode }) {
  const [ajustes, setAjustes] = useState<Ajustes>(leer)
  useEffect(() => { try { localStorage.setItem('pp-ajustes', JSON.stringify(ajustes)) } catch { /* sin almacenamiento */ } }, [ajustes])
  const setAjuste = <K extends keyof Ajustes>(k: K, v: Ajustes[K]) => setAjustes((a) => ({ ...a, [k]: v }))
  return <Ctx.Provider value={{ ajustes, setAjuste }}>{children}</Ctx.Provider>
}

export const usePreferencias = () => useContext(Ctx)
