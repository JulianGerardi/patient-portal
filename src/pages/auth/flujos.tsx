import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronRight, CircleCheck, Hash, KeyRound, Lock, Mail, MailCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar, inicialesDe } from '@/components/ui/avatar'
import { StepIndicator } from '@/components/ui/step-indicator'
import { AuthField, AuthHeader, AuthLayout, BackToLogin } from '@/components/auth/AuthLayout'
import { OjoClave } from './Login'
import { usePortal } from '@/data/store'
import { CUENTA } from '@/data/portal'

/* Reglas de la clave del portal real: 8+, mayúscula, minúscula, número y un carácter especial (portal.md). */
const REGLAS = [
  { texto: 'At least 8 characters', ok: (c: string) => c.length >= 8 },
  { texto: 'One uppercase letter', ok: (c: string) => /[A-Z]/.test(c) },
  { texto: 'One lowercase letter', ok: (c: string) => /[a-z]/.test(c) },
  { texto: 'One number', ok: (c: string) => /\d/.test(c) },
  { texto: 'One special character', ok: (c: string) => /[^A-Za-z0-9]/.test(c) },
]
const claveValida = (c: string) => REGLAS.every((r) => r.ok(c))

function ReglasClave({ clave }: { clave: string }) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5" aria-label="Password requirements">
      {REGLAS.map((r) => {
        const ok = r.ok(clave)
        return (
          <li key={r.texto} className={cn('flex items-center gap-1.5 text-[11px] transition-colors', ok ? 'text-dash-ok-fg' : 'text-ink-muted')}>
            <span className={cn('flex size-3.5 items-center justify-center rounded-full border', ok ? 'border-dash-ok-fg bg-dash-ok-fg text-white' : 'border-line-strong')}>
              {ok && <Check className="size-2.5" strokeWidth={3} />}
            </span>
            {r.texto}
          </li>
        )
      })}
    </ul>
  )
}

/** Clave nueva con las reglas a la vista y la confirmación. */
function NuevaClave({ clave, setClave, repetir, setRepetir, intento }: { clave: string; setClave: (v: string) => void; repetir: string; setRepetir: (v: string) => void; intento: boolean }) {
  const [ver, setVer] = useState(false)
  return (
    <>
      <AuthField label="New password" icon={Lock} type={ver ? 'text' : 'password'} value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="new-password" placeholder="Create a password"
        error={intento && !claveValida(clave) ? 'The password does not meet every requirement.' : undefined}
        adorno={<OjoClave ver={ver} onClick={() => setVer((v) => !v)} />} />
      <ReglasClave clave={clave} />
      <AuthField label="Confirm password" icon={Lock} type={ver ? 'text' : 'password'} value={repetir} onChange={(e) => setRepetir(e.target.value)} autoComplete="new-password" placeholder="Repeat the password"
        error={intento && repetir !== clave ? 'The passwords do not match.' : undefined} />
    </>
  )
}

/** Código de 6 caracteres enviado por mail, con reenvío. */
function CampoCodigo({ codigo, setCodigo, intento, email }: { codigo: string; setCodigo: (v: string) => void; intento: boolean; email: string }) {
  const [reenviado, setReenviado] = useState(false)
  return (
    <>
      <AuthField label="Verification code" icon={KeyRound} inputMode="numeric" maxLength={6} value={codigo} onChange={(e) => setCodigo(e.target.value.replace(/\s/g, ''))} placeholder="6-digit code" autoComplete="one-time-code" className="mt-7"
        error={intento && codigo.length < 6 ? 'Enter the 6-digit code we sent you.' : undefined} />
      <p className="mt-2 text-[11px] text-ink-muted">
        Sent to <span className="font-medium text-ink">{email}</span>.{' '}
        {reenviado ? <span className="text-dash-ok-fg">New code sent.</span> : (
          <button type="button" onClick={() => setReenviado(true)} className="font-semibold text-dash-blue hover:underline">Resend code</button>
        )}
      </p>
    </>
  )
}

function Listo({ title, detail }: { title: string; detail: string }) {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col">
      <AuthHeader icon={<CircleCheck className="size-7" />} title={title} detail={detail} />
      <Button className="mt-7 h-10" onClick={() => navigate('/login')}>Continue to sign in</Button>
    </div>
  )
}

export function ForgotPassword() {
  const [paso, setPaso] = useState(0)
  const [email, setEmail] = useState('')
  const [codigo, setCodigo] = useState('')
  const [clave, setClave] = useState('')
  const [repetir, setRepetir] = useState('')
  const [intento, setIntento] = useState(false)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const seguir = (e: React.FormEvent) => {
    e.preventDefault()
    setIntento(true)
    if (paso === 0 && emailOk) { setIntento(false); setPaso(1) }
    if (paso === 1 && codigo.length === 6 && claveValida(clave) && clave === repetir) setPaso(2)
  }

  return (
    <AuthLayout>
      {paso === 2 ? <Listo title="Password updated" detail="You can now sign in with your new password." /> : (
        <form onSubmit={seguir} noValidate className="flex flex-col">
          {paso === 0 ? (
            <>
              <AuthHeader title="Forgot your password?" detail="Enter your email and we'll send you a code to reset it." />
              <AuthField label="Email" icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value.toLowerCase())} autoComplete="email" placeholder="example@example.com" className="mt-7"
                error={intento && !emailOk ? 'Enter a valid email address.' : undefined} />
              <Button type="submit" className="mt-6 h-10">Send code</Button>
            </>
          ) : (
            <>
              <AuthHeader icon={<MailCheck className="size-7" />} title="Reset your password" detail="Enter the code from your email and create a new password." />
              <CampoCodigo codigo={codigo} setCodigo={setCodigo} intento={intento} email={email} />
              <NuevaClave clave={clave} setClave={setClave} repetir={repetir} setRepetir={setRepetir} intento={intento} />
              <Button type="submit" className="mt-6 h-10">Reset password</Button>
            </>
          )}
          <BackToLogin />
        </form>
      )}
    </AuthLayout>
  )
}

const PASOS_ALTA = ['Patient number', 'Verify email', 'Password']

export function SignUp() {
  const [paso, setPaso] = useState(0)
  const [numero, setNumero] = useState('')
  const [codigo, setCodigo] = useState('')
  const [clave, setClave] = useState('')
  const [repetir, setRepetir] = useState('')
  const [intento, setIntento] = useState(false)
  const numeroOk = /^P?\d{6,}$/i.test(numero.trim())

  const seguir = (e: React.FormEvent) => {
    e.preventDefault()
    setIntento(true)
    const ok = [numeroOk, codigo.length === 6, claveValida(clave) && clave === repetir][paso]
    if (ok) { setIntento(false); setPaso((p) => p + 1) }
  }

  if (paso === 3) return <AuthLayout><Listo title="Your account is ready" detail="Sign in with your email and the password you just created." /></AuthLayout>

  return (
    <AuthLayout>
      <form onSubmit={seguir} noValidate className="flex flex-col">
        <AuthHeader title="Create your account" detail={[
          'Use the patient number the clinic gave you. It is on your appointment confirmation.',
          'We sent a verification code to the email the clinic has on file.',
          'Choose a password to sign in to the portal.',
        ][paso]} />
        <StepIndicator total={3} current={paso + 1} labels={PASOS_ALTA} className="mt-6" />
        {paso === 0 && (
          <AuthField label="Patient number" icon={Hash} value={numero} onChange={(e) => setNumero(e.target.value.toUpperCase())} placeholder="P87350035" className="mt-6"
            error={intento && !numeroOk ? 'Enter the patient number as it appears on your confirmation.' : undefined} />
        )}
        {paso === 1 && <CampoCodigo codigo={codigo} setCodigo={setCodigo} intento={intento} email={CUENTA.email.replace(/^(.).+(@.+)$/, '$1••••$2')} />}
        {paso === 2 && <NuevaClave clave={clave} setClave={setClave} repetir={repetir} setRepetir={setRepetir} intento={intento} />}
        <div className="mt-6 flex gap-3 [&>button]:h-10 [&>button]:flex-1">
          {paso > 0 && <Button variant="secondary" onClick={() => { setIntento(false); setPaso((p) => p - 1) }}>Return</Button>}
          <Button type="submit">{paso === 2 ? 'Create account' : 'Continue'}</Button>
        </div>
        <BackToLogin />
      </form>
    </AuthLayout>
  )
}

export function SelectPatient() {
  const navigate = useNavigate()
  const { pacientes, elegirPaciente } = usePortal()
  return (
    <AuthLayout>
      <AuthHeader title="Who are you checking on?" detail="Your account manages more than one patient. You can switch anytime from the top bar." />
      <ul className="mt-7 flex flex-col gap-2">
        {pacientes.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => { elegirPaciente(p.id); navigate('/') }}
              className="flex w-full items-center gap-3 rounded-lg border border-line bg-surface px-3 py-3 text-left transition-colors hover:border-dash-blue hover:bg-info-bg focus-visible:outline-2 focus-visible:outline-dash-blue"
            >
              <Avatar initials={inicialesDe(p.nombre)} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold text-ink">{p.nombre}</span>
                <span className="block text-[11px] text-ink-muted">{p.relacion === 'Self' ? 'You' : p.relacion} · {p.edad} years · {p.numero}</span>
              </span>
              <ChevronRight className="size-4 text-ink-muted" />
            </button>
          </li>
        ))}
      </ul>
    </AuthLayout>
  )
}
