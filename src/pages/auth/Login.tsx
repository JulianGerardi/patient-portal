import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AuthField, AuthHeader, AuthLayout } from '@/components/auth/AuthLayout'
import { usePortal } from '@/data/store'
import { CLINICA, CUENTA, PACIENTES } from '@/data/portal'

export function OjoClave({ ver, onClick }: { ver: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={ver ? 'Hide password' : 'Show password'} className="shrink-0 text-ink-faint transition-colors hover:text-ink">
      {ver ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  )
}

/** Login de Figma Flows; al volver de "Create new password" llega con el email fijo (portal.md, "Acceso"). */
export default function Login() {
  const navigate = useNavigate()
  const fijo = (useLocation().state as { email?: string } | null)?.email
  const { entrar } = usePortal()
  const [email, setEmail] = useState(fijo ?? CUENTA.email)
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [error, setError] = useState(false)
  const [cargando, setCargando] = useState(false)

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (email.trim().toLowerCase() !== CUENTA.email) return setError(true)
    setError(false)
    setCargando(true)
    window.setTimeout(() => {
      entrar()
      navigate(PACIENTES.length > 1 ? '/select-patient' : '/')
    }, 500)
  }

  const fallo = error ? 'Incorrect email or password.' : undefined
  return (
    <AuthLayout>
      <form onSubmit={enviar} noValidate className="flex flex-col">
        <AuthHeader title={fijo ? 'Hi! Welcome' : `Welcome! ${CLINICA.nombre}!`} detail={fijo ? 'Login to your account' : 'Enter your credentials to access your account'} />
        <AuthField label="Email" icon={Mail} type="email" value={email} disabled={!!fijo} onChange={(e) => { setEmail(e.target.value); setError(false) }} autoComplete="email" placeholder="example@example.com" className="mt-7" error={error ? '' : undefined} />
        <AuthField
          label={<><span>Password<span className="text-required">*</span></span><Link to="/forgot-password" className="text-xs font-medium text-dash-blue hover:underline">Forgot your password?</Link></>}
          icon={Lock}
          type={ver ? 'text' : 'password'}
          value={clave}
          onChange={(e) => { setClave(e.target.value); setError(false) }}
          autoComplete="current-password"
          placeholder="Enter password"
          error={fallo}
          adorno={<OjoClave ver={ver} onClick={() => setVer((v) => !v)} />}
        />
        <Button type="submit" loading={cargando} disabled={!email.trim() || !clave} className="mt-6 h-10">Login</Button>
        {!fijo && (
          <p className="mt-6 text-center text-[13px] text-ink-soft">
            Don&apos;t have an account?{' '}
            <Link to="/sign-up" className="font-semibold text-dash-blue hover:underline">Sign up</Link>
          </p>
        )}
      </form>
    </AuthLayout>
  )
}
