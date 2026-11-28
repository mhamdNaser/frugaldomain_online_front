// Google Tag Manager (preferred) or Google Analytics 4, loaded ONLY after the visitor accepts
// (no cookies or requests before). Configure in frontend/.env:
//   VITE_GTM_ID=GTM-XXXXXXX            → loads the GTM container (configure the GA4 tag inside GTM)
//   VITE_GA_MEASUREMENT_ID=G-XXXXXXXX  → loads GA4 directly (used only when no GTM id is set)
// Both empty = analytics fully off, no banner.

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const GTM_PATTERN = /^GTM-[A-Z0-9]{4,12}$/
const GA_PATTERN = /^G-[A-Z0-9]{4,12}$/
const gtm = String(import.meta.env.VITE_GTM_ID ?? '').trim()
const ga = String(import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim()
/** The container/measurement id to load after consent, or null when analytics is off. */
export const analyticsId: string | null = GTM_PATTERN.test(gtm)
  ? gtm
  : GA_PATTERN.test(ga)
    ? ga
    : null

export type Consent = 'granted' | 'denied'
const KEY = 'fd:analytics-consent'

export function readConsent(): Consent | null {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'granted' || value === 'denied' ? value : null
  } catch {
    return null
  }
}

export function saveConsent(value: Consent): void {
  try {
    localStorage.setItem(KEY, value)
  } catch {
    // storage blocked: banner will simply ask again next visit
  }
}

/**
 * URL sent to Google: origin + path only. Query strings can carry secrets
 * (password-reset token and email) and must never reach analytics.
 */
export function safePageLocation(href: string): string {
  const url = new URL(href)
  return `${url.origin}${url.pathname}`
}

export function loadAnalytics(id: string): void {
  if (window.gtag) return
  if (GTM_PATTERN.test(id)) return loadTagManager(id)
  window.dataLayer = window.dataLayer ?? []
  // gtag.js requires the real `arguments` object, not an array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params -- Google's gtag contract needs `arguments`
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  window.gtag('js', new Date())
  window.gtag('config', id, {
    page_location: safePageLocation(window.location.href),
    page_referrer: document.referrer ? safePageLocation(document.referrer) : '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

/**
 * GTM container. Consent defaults are pushed first so every tag inside GTM sees them.
 * Note for GTM setup: the CSP blocks "Custom HTML" tags (no unsafe-inline) — use the
 * built-in Google Analytics: GA4 tag only.
 */
function loadTagManager(id: string): void {
  window.dataLayer = window.dataLayer ?? []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params -- Google's gtag contract needs `arguments`
    window.dataLayer!.push(arguments)
  }
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

/** Withdraw consent: remove GA cookies for this site and stop loading GA. */
export function revokeAnalytics(): void {
  saveConsent('denied')
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0] ?? ''
    if (name === '_ga' || name.startsWith('_ga_')) {
      const host = window.location.hostname
      for (const domain of [host, `.${host.replace(/^www\./, '')}`])
        document.cookie = `${name}=; Max-Age=0; path=/; domain=${domain}`
      document.cookie = `${name}=; Max-Age=0; path=/`
    }
  }
}
