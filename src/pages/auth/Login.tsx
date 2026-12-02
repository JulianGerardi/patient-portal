import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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

export default function Login() {
  const navigate = useNavigate()
  const { entrar } = usePortal()
  const [email, setEmail] = useState(CUENTA.email)
  const [clave, setClave] = useState('')
  const [ver, setVer] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !clave) return setError('Enter your email and password to continue.')
    setError('')
    setCargando(true)
    window.setTimeout(() => {
      entrar()
      /* Con más de un paciente en la cuenta (guardián) se elige a quién ver (portal.md, "Select patient"). */
      navigate(PACIENTES.length > 1 ? '/select-patient' : '/')
    }, 500)
  }

  return (
    <AuthLayout>
      <form onSubmit={enviar} noValidate className="flex flex-col">
        <AuthHeader title={`Welcome to ${CLINICA.nombre}`} detail="Sign in to see your appointments, documents and treatment plans." />
        <AuthField label="Email" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="example@example.com" className="mt-7" />
        <AuthField
          label={<><span>Password<span className="text-required">*</span></span><Link to="/forgot-password" className="text-xs font-medium text-dash-blue hover:underline">Forgot your password?</Link></>}
          icon={Lock}
          type={ver ? 'text' : 'password'}
          value={clave}
          onChange={(e) => setClave(e.target.value)}
          autoComplete="current-password"
          placeholder="••••••••"
          error={error || undefined}
          adorno={<OjoClave ver={ver} onClick={() => setVer((v) => !v)} />}
        />
        <Button type="submit" loading={cargando} className="mt-6 h-10">Login</Button>
        <p className="mt-6 text-center text-[13px] text-ink-soft">
          First time here?{' '}
          <Link to="/sign-up" className="font-semibold text-dash-blue hover:underline">Create your account</Link>
        </p>
      </form>
    </AuthLayout>
  )
}
