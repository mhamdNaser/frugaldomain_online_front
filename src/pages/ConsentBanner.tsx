import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  loadAnalytics,
  readConsent,
  revokeAnalytics,
  saveConsent,
  type Consent,
} from '../analytics.ts'
import { t, type Locale } from '../i18n.ts'
import { useHydrated } from './account/useSearchParam.ts'

const noop = () => () => {}

/**
 * Renders nothing when analytics is not configured (no id).
 * The banner is part of the prerendered HTML so it paints immediately (it is often the
 * largest element on a first visit; rendering it after JS delayed LCP). Visitors who
 * already chose never see it: the inline head script sets <html data-consent> before
 * paint and CSS hides `.consent-pending` until React takes over.
 */
export function ConsentBanner({
  locale,
  measurementId,
}: {
  locale: Locale
  measurementId: string | null
}) {
  const hydrated = useHydrated()
  // null during prerender and hydration, so the markup always matches.
  const stored = useSyncExternalStore(noop, readConsent, () => null)
  const [choice, setChoice] = useState<Consent | null>(null)
  const [reopened, setReopened] = useState(false)
  const effective = choice ?? stored

  // Loading a third-party script is a side effect on the outside world: effect is correct here.
  useEffect(() => {
    if (measurementId && effective === 'granted') loadAnalytics(measurementId)
  }, [measurementId, effective])

  if (!measurementId) return null

  const decide = (value: Consent) => {
    if (value === 'denied' && effective === 'granted') {
      revokeAnalytics()
      window.location.reload() // unload analytics already running on this page
      return
    }
    saveConsent(value)
    setChoice(value)
    setReopened(false)
  }

  if (effective && !reopened)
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
    <section
      className={hydrated ? 'consent' : 'consent consent-pending'}
      aria-labelledby="consent-title"
    >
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
