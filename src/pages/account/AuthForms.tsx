import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client.ts'
import { useAuthMutation } from '../../api/queries.ts'
import { t, type Locale } from '../../i18n.ts'
import { pathFor, type AccountPage } from '../../routes.ts'
import { fieldError, formError } from './errors.ts'
import { Field } from './Field.tsx'
import { useResetLink } from './resetLink.ts'
import { useHydrated } from './useSearchParam.ts'

const link = (locale: Locale, page: AccountPage) =>
  pathFor({ kind: 'account', locale, page })

function FormStatus({ locale, error }: { locale: Locale; error: unknown }) {
  const message = formError(locale, error)
  return (
    <div aria-live="polite">
      {message && (
        <p className="error" role="alert">
          {message}
        </p>
      )}
    </div>
  )
}

/** After sign-in/up, or when the session is already signed in, go to the account page. */
const toAccount = (locale: Locale) => {
  const go = () => window.location.assign(link(locale, 'overview'))
  return {
    onSuccess: go,
    onError: (e: unknown) => {
      if (e instanceof ApiError && e.code === 'already_authenticated') go()
    },
  }
}

export function LoginForm({ locale }: { locale: Locale }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useAuthMutation<{ email: string; password: string }>(
    '/auth/login',
    true,
  )

  function submit(event: FormEvent) {
    event.preventDefault()
    login.mutate({ email, password }, toAccount(locale))
  }

  return (
    <form onSubmit={submit} noValidate className="auth-form">
      <Field
        label={t(locale, 'fieldEmail')}
        type="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
        error={fieldError(locale, login.error, 'email')}
      />
      <Field
        label={t(locale, 'fieldPassword')}
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        error={fieldError(locale, login.error, 'password')}
      />
      <FormStatus locale={locale} error={login.error} />
      <button className="button" type="submit" disabled={login.isPending}>
        {login.isPending ? t(locale, 'working') : t(locale, 'submitLogin')}
      </button>
      <p>
        <a href={link(locale, 'forgot-password')}>{t(locale, 'forgotLink')}</a>
      </p>
      <p>
        <a href={link(locale, 'register')}>{t(locale, 'noAccount')}</a>
      </p>
    </form>
  )
}

export function RegisterForm({ locale }: { locale: Locale }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })
  const register = useAuthMutation<typeof form & { locale: Locale }>(
    '/auth/register',
    true,
  )
  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }))
  const err = (field: string) => fieldError(locale, register.error, field)

  function submit(event: FormEvent) {
    event.preventDefault()
    register.mutate({ ...form, locale }, toAccount(locale))
  }

  return (
    <form onSubmit={submit} noValidate className="auth-form">
      <Field
        label={t(locale, 'fieldName')}
        autoComplete="name"
        value={form.name}
        onChange={set('name')}
        error={err('name')}
      />
      <Field
        label={t(locale, 'fieldEmail')}
        type="email"
        autoComplete="email"
        value={form.email}
        onChange={set('email')}
        error={err('email')}
      />
      <Field
        label={t(locale, 'fieldPassword')}
        type="password"
        autoComplete="new-password"
        hint={t(locale, 'passwordHint')}
        value={form.password}
        onChange={set('password')}
        error={err('password')}
      />
      <Field
        label={t(locale, 'fieldPasswordConfirm')}
        type="password"
        autoComplete="new-password"
        value={form.password_confirmation}
        onChange={set('password_confirmation')}
      />
      <FormStatus locale={locale} error={register.error} />
      <button className="button" type="submit" disabled={register.isPending}>
        {register.isPending
          ? t(locale, 'working')
          : t(locale, 'submitRegister')}
      </button>
      <p>
        <a href={link(locale, 'login')}>{t(locale, 'haveAccount')}</a>
      </p>
    </form>
  )
}

export function ForgotPasswordForm({ locale }: { locale: Locale }) {
  const [email, setEmail] = useState('')
  const forgot = useAuthMutation<{ email: string }>(
    '/auth/forgot-password',
    false,
  )

  function submit(event: FormEvent) {
    event.preventDefault()
    forgot.mutate({ email })
  }

  if (forgot.isSuccess)
    return <output className="notice">{t(locale, 'forgotSent')}</output>

  return (
    <form onSubmit={submit} noValidate className="auth-form">
      <Field
        label={t(locale, 'fieldEmail')}
        type="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
        error={fieldError(locale, forgot.error, 'email')}
      />
      <FormStatus locale={locale} error={forgot.error} />
      <button className="button" type="submit" disabled={forgot.isPending}>
        {forgot.isPending ? t(locale, 'working') : t(locale, 'submitForgot')}
      </button>
    </form>
  )
}

export function ResetPasswordForm({ locale }: { locale: Locale }) {
  // Token and email came in the email link; main.tsx already removed them from the URL.
  const captured = useResetLink()
  const hydrated = useHydrated()
  const resetLink = hydrated ? (captured ?? { token: '', email: '' }) : null
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const reset = useAuthMutation<{
    token: string
    email: string
    password: string
    password_confirmation: string
  }>('/auth/reset-password', false)

  if (resetLink && (!resetLink.token || !resetLink.email))
    return <p className="error">{t(locale, 'errResetMissing')}</p>

  if (reset.isSuccess)
    return (
      <output className="notice">
        {t(locale, 'resetDone')}{' '}
        <a href={link(locale, 'login')}>{t(locale, 'loginTitle')}</a>
      </output>
    )

  function submit(event: FormEvent) {
    event.preventDefault()
    if (resetLink)
      reset.mutate({
        ...resetLink,
        password,
        password_confirmation: confirmation,
      })
  }

  return (
    <form onSubmit={submit} noValidate className="auth-form">
      <Field
        label={t(locale, 'fieldPassword')}
        type="password"
        autoComplete="new-password"
        hint={t(locale, 'passwordHint')}
        value={password}
        onChange={setPassword}
        error={fieldError(locale, reset.error, 'password')}
      />
      <Field
        label={t(locale, 'fieldPasswordConfirm')}
        type="password"
        autoComplete="new-password"
        value={confirmation}
        onChange={setConfirmation}
      />
      <FormStatus locale={locale} error={reset.error} />
      <button
        className="button"
        type="submit"
        disabled={reset.isPending || !resetLink}
      >
        {reset.isPending ? t(locale, 'working') : t(locale, 'submitReset')}
      </button>
    </form>
  )
}
