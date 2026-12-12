import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Check, ChevronRight, Hash, KeyRound, Lock, Mail, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { Pill } from '@/components/ui/pill'
import { cn } from '@/lib/utils'
import { TARJETA_SELECCIONADA } from '@/lib/estilos'
import { aviso } from '@/components/ui/toaster'
import { AuthField, AuthHeader, AuthLayout, BackToLogin } from '@/components/auth/AuthLayout'
import { OjoClave } from './Login'
import { usePortal } from '@/data/store'
import { CUENTA, PACIENTES } from '@/data/portal'

/* Alta y recuperación según Figma Flows "Patient Portal — Login" y "Error Messages" (portal.md, "Acceso"). */
const claveFuerte = (c: string) => c.length >= 8 && /[A-Z]/.test(c) && /[a-z]/.test(c) && /\d/.test(c) && /[^A-Za-z0-9]/.test(c)
const VISTO = <Check className="size-7" strokeWidth={2.5} />

function Clave({ label, valor, setValor, error, className }: { label: string; valor: string; setValor: (v: string) => void; error?: string; className?: string }) {
  const [ver, setVer] = useState(false)
  return (
    <AuthField label={label} icon={Lock} type={ver ? 'text' : 'password'} value={valor} onChange={(e) => setValor(e.target.value)} autoComplete="new-password" placeholder="Enter password" className={className}
      error={error} adorno={<OjoClave ver={ver} onClick={() => setVer((v) => !v)} />} />
  )
}

/** "Check your email": el código, "Verify code" y "Resend code". */
function Verificar({ onOk }: { onOk: () => void }) {
  const [codigo, setCodigo] = useState('')
  const verificar = (e: React.FormEvent) => {
    e.preventDefault()
    if (codigo.length < 6) return aviso.error('The verification code is incorrect.')
    onOk()
  }
  return (
    <form onSubmit={verificar} noValidate className="flex flex-col">
      <AuthHeader ok icon={VISTO} title="Check your email" detail="We sent a verification code to your registered email address." />
      <AuthField label="Verification code" icon={KeyRound} inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\s/g, ''))} placeholder="Enter code" autoComplete="one-time-code" className="mt-7" />
      <Button type="submit" disabled={!codigo} className="mt-6 h-10">Verify code</Button>
      <Button variant="secondary" onClick={() => { setCodigo(''); aviso.ok('We sent you a new code.') }} className="mt-3 h-10"><RefreshCw className="size-4" /> Resend code</Button>
    </form>
  )
}

export function ForgotPassword() {
  const navigate = useNavigate()
  const [paso, setPaso] = useState(0)
  const [email, setEmail] = useState('')
  const [clave, setClave] = useState('')
  const [repetir, setRepetir] = useState('')
  const [intento, setIntento] = useState(false)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const confirmar = (e: React.FormEvent) => {
    e.preventDefault()
    setIntento(true)
    if (paso === 0 && emailOk) { setIntento(false); setPaso(1) }
    if (paso === 2 && claveFuerte(clave) && clave === repetir) navigate('/login', { state: { email } })
  }

  return (
    <AuthLayout>
      {paso === 1 ? <Verificar onOk={() => setPaso(2)} /> : (
        <form onSubmit={confirmar} noValidate className="flex flex-col">
          {paso === 0 ? (
            <>
              <AuthHeader title="Forgot your password?" detail="Enter your email to receive a verification code." />
              <AuthField label="Email" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value.toLowerCase())} autoComplete="email" placeholder="example@example.com" className="mt-7"
                error={intento && !emailOk ? 'Enter a valid email address.' : undefined} />
            </>
          ) : (
            <>
              <AuthHeader title={`Hi! ${CUENTA.nombre}`} detail="Create new password" />
              <Clave label="New password" className="mt-7" valor={clave} setValor={setClave} error={intento && !claveFuerte(clave) ? 'Please choose a stronger password.' : undefined} />
              <Clave label="Repeat password" valor={repetir} setValor={setRepetir} error={intento && repetir !== clave ? 'The passwords do not match.' : undefined} />
            </>
          )}
          <Button type="submit" disabled={paso === 0 ? !email : !clave || !repetir} className="mt-6 h-10">Confirm</Button>
          <BackToLogin />
        </form>
      )}
    </AuthLayout>
  )
}

export function SignUp() {
  const navigate = useNavigate()
  const { entrar } = usePortal()
  const [paso, setPaso] = useState(0)
  const [numero, setNumero] = useState('')
  const [clave, setClave] = useState('')
  const [debil, setDebil] = useState(false)

  const confirmarNumero = (e: React.FormEvent) => {
    e.preventDefault()
    const n = numero.trim().toUpperCase()
    if (!/^P?\d{6,}$/.test(n)) return aviso.error('We could not find a patient record with that number. Please check the number and try again.')
    if (PACIENTES.some((p) => p.numero === n)) return aviso.error('An account already exists for this patient number. Please sign in instead.')
    setPaso(1)
  }
  const registrar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!claveFuerte(clave)) return setDebil(true)
    setPaso(3)
  }

  return (
    <AuthLayout>
      {paso === 0 && (
        <form onSubmit={confirmarNumero} noValidate className="flex flex-col">
          <AuthHeader title="Enter your Patient Number" detail="Enter your number to create your account" />
          <AuthField label="Patient Number" icon={Hash} value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Enter your patient number" className="mt-7" />
          <Button type="submit" disabled={!numero.trim()} className="mt-6 h-10">Confirm</Button>
          <BackToLogin />
        </form>
      )}
      {paso === 1 && <Verificar onOk={() => setPaso(2)} />}
      {paso === 2 && (
        <form onSubmit={registrar} noValidate className="flex flex-col">
          <AuthHeader title={`Hi! ${CUENTA.nombre}`} detail="Create your account" />
          <AuthField label="Email" icon={Mail} type="email" value={CUENTA.email} disabled readOnly className="mt-7" />
          <Clave label="Password" valor={clave} setValor={(v) => { setClave(v); setDebil(false) }} error={debil ? 'Please choose a stronger password.' : undefined} />
          <Button type="submit" disabled={!clave} className="mt-6 h-10">Register</Button>
        </form>
      )}
      {paso === 3 && (
        <div className="flex flex-col">
          <AuthHeader ok icon={VISTO} title="Welcome!" detail="Your account has been set successfully" />
          <Button className="mt-7 h-10" onClick={() => { entrar(); navigate('/') }}>Go to dashboard</Button>
        </div>
      )}
    </AuthLayout>
  )
}

/* Elegir paciente: una card por paciente; al cambiar desde el portal, el actual va marcado y se vuelve con la flecha (portal.md, "Celular (15)"). */
export function SelectPatient() {
  const navigate = useNavigate()
  const cambiando = !!(useLocation().state as { cambiar?: boolean } | null)?.cambiar
  const { paciente: actual, pacientes, elegirPaciente } = usePortal()
  const elegir = (id: string, nombre: string) => {
    elegirPaciente(id)
    navigate('/', { replace: cambiando })
    if (cambiando && id !== actual.id) aviso.info(`You're now viewing ${nombre.split(' ')[0]}'s portal.`)
  }
  return (
    <AuthLayout arriba={cambiando}>
      {cambiando ? (
        <>
          <Button variant="ghost" size="sm" aria-label="Back" onClick={() => navigate(-1)} className="-ml-2 size-10 self-start px-0"><ArrowLeft className="size-5" /></Button>
          <h1 className="mt-3 text-[26px] leading-tight font-bold text-ink">Switch patient</h1>
          <p className="mt-1 text-[13px] text-ink-muted">Choose whose portal you want to see.</p>
        </>
      ) : (
        <AuthHeader title="Select a patient" detail="Your account manages more than one patient." />
      )}
      <ul className="mt-6 flex flex-col gap-3">
        {pacientes.map((p) => {
          const esActual = cambiando && p.id === actual.id
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-current={esActual || undefined}
                onClick={() => elegir(p.id, p.nombre)}
                className={cn('flex min-h-20 w-full items-center gap-3.5 rounded-xl border bg-surface p-4 text-left shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dash-blue',
                  esActual ? cn('border-dash-blue', TARJETA_SELECCIONADA) : 'border-line hover:border-dash-blue/40 hover:bg-surface-muted active:bg-surface-muted')}
              >
                <Avatar initials={inicialesDe(p.nombre)} size={44} />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-[15px] font-semibold text-ink">{p.nombre}</span>
                    <Pill tone={p.relacion === 'Self' ? 'info' : 'neutral'} size="sm" className="shrink-0">{p.relacion === 'Self' ? 'You' : p.relacion}</Pill>
                  </span>
                  <span className="truncate text-[12px] text-ink-muted tabular-nums">{p.numero} · {p.edad} years</span>
                </span>
                {esActual
                  ? <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-dash-blue text-white" role="img" aria-label="Current patient"><Check className="size-4" strokeWidth={3} /></span>
                  : <ChevronRight className="size-5 shrink-0 text-ink-muted" aria-hidden />}
              </button>
            </li>
          )
        })}
      </ul>
    </AuthLayout>
  )
}
