import { useEffect, useState } from 'react'
import {
  loadAnalytics,
  readConsent,
  revokeAnalytics,
  saveConsent,
} from '../analytics.ts'
import { t, type Locale } from '../i18n.ts'
import { useHydrated } from './account/useSearchParam.ts'

/** Renders nothing when analytics is not configured (no measurement id). */
export function ConsentBanner({
  locale,
  measurementId,
}: {
  locale: Locale
  measurementId: string | null
}) {
  const hydrated = useHydrated()
  const [choice, setChoice] = useState(readConsent)
  const [reopened, setReopened] = useState(false)

  // Loading a third-party script is a side effect on the outside world: effect is correct here.
  useEffect(() => {
    if (measurementId && choice === 'granted') loadAnalytics(measurementId)
  }, [measurementId, choice])

  if (!measurementId || !hydrated) return null

  const decide = (value: 'granted' | 'denied') => {
    if (value === 'denied' && choice === 'granted') {
      revokeAnalytics()
      window.location.reload() // unload GA already running on this page
      return
    }
    saveConsent(value)
    setChoice(value)
    setReopened(false)
  }

  if (choice && !reopened)
    return (
      <button
        type="button"
        className="consent-reopen"
        onClick={() => setReopened(true)}
      >
        {t(locale, 'cookieSettings')}
      </button>
    )

  return (
    <section className="consent" aria-labelledby="consent-title">
      <h2 id="consent-title">{t(locale, 'consentTitle')}</h2>
      <p>{t(locale, 'consentBody')}</p>
      <div className="actions">
        <button
          type="button"
          className="button"
          onClick={() => decide('granted')}
        >
          {t(locale, 'consentAccept')}
        </button>
        <button
          type="button"
          className="button secondary"
          onClick={() => decide('denied')}
        >
          {t(locale, 'consentDecline')}
        </button>
      </div>
    </section>
  )
}
