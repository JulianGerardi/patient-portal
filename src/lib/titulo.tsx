import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/* WCAG 2.4.2: cada pantalla con su título (portal.md, "WCAG"). */
const TITULOS: [RegExp, string][] = [
  [/^\/documents\/.+/, 'Document'], [/^\/documents/, 'Documents'], [/^\/questionnaires/, 'Questionnaires'],
  [/^\/treatments\/.+/, 'Treatment plan'], [/^\/treatments/, 'Treatment plans'], [/^\/notifications/, 'Notifications'],
  [/^\/login/, 'Log in'], [/^\/forgot-password/, 'Reset your password'], [/^\/sign-up/, 'Create your account'],
  [/^\/select-patient/, 'Select patient'], [/^\/appointment-link-expired/, 'Link expired'], [/^\/$/, 'Overview'], [/^\/more\/patient/, 'Patient information'], [/^\/more\/history/, 'Medical history'], [/^\/more/, 'Patient'], [/^\/appointments/, 'Appointments'],
]

export function TituloPagina() {
  const { pathname } = useLocation()
  useEffect(() => {
    const t = TITULOS.find(([r]) => r.test(pathname))?.[1]
    document.title = t ? `${t} · Patient Portal` : 'Patient Portal · Confidentally'
  }, [pathname])
  return null
}
