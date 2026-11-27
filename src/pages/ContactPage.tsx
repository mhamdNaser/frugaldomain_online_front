import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { api } from '../api/client.ts'
import { pageContent } from '../content/pages.ts'
import { t, type Locale } from '../i18n.ts'
import { owner } from '../site.ts'
import { fieldError, formError } from './account/errors.ts'
import { Field } from './account/Field.tsx'
import { SocialLinks } from './SocialLinks.tsx'

const empty = { name: '', email: '', subject: '', message: '', website: '' }

export function ContactPage({ locale }: { locale: Locale }) {
  const content = pageContent[locale].contact
  const [form, setForm] = useState(empty)
  const send = useMutation({
    mutationFn: (body: typeof form & { locale: Locale }) =>
      api<{ message: string }>('/contact', { method: 'POST', body }),
  })
  const set = (key: keyof typeof form) => (value: string) =>
    setForm((f) => ({ ...f, [key]: value }))
  const err = (field: string) => fieldError(locale, send.error, field)
  const status = formError(locale, send.error)

  function submit(event: FormEvent) {
    event.preventDefault()
    send.mutate({ ...form, locale })
  }

  return (
    <div className="contact">
      <div>
        <h1>{content.h1}</h1>
        <p className="lead">{content.intro}</p>

        {send.isSuccess ? (
          <div className="notice">
            <output>{t(locale, 'contactSent')}</output>
            <p>
              <button
                type="button"
                className="button secondary"
                onClick={() => {
                  setForm(empty)
                  send.reset()
                }}
              >
                {t(locale, 'sendAnother')}
              </button>
            </p>
          </div>
        ) : (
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
              label={t(locale, 'fieldSubject')}
              autoComplete="off"
              value={form.subject}
              onChange={set('subject')}
              error={err('subject')}
            />
            <Field
              label={t(locale, 'fieldMessage')}
              multiline
              autoComplete="off"
              hint={t(locale, 'messageHint')}
              value={form.message}
              onChange={set('message')}
              error={err('message')}
            />
            {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
            <div className="visually-hidden" aria-hidden="true">
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => set('website')(e.target.value)}
                />
              </label>
            </div>
            <div aria-live="polite">
              {status && (
                <p className="error" role="alert">
                  {status}
                </p>
              )}
            </div>
            <button className="button" type="submit" disabled={send.isPending}>
              {send.isPending
                ? t(locale, 'working')
                : t(locale, 'submitContact')}
            </button>
          </form>
        )}
      </div>

      <aside className="contact-aside" aria-labelledby="contact-other">
        <h2 id="contact-other">{t(locale, 'contactOther')}</h2>
        <p>
          {t(locale, 'contactEmail')}:{' '}
          <a href={`mailto:${owner.email}`} dir="ltr">
            {owner.email}
          </a>
        </p>
        <SocialLinks />
      </aside>
    </div>
  )
}
