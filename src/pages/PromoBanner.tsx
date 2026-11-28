import { t, type Locale } from '../i18n.ts'

/**
 * Cross-promotion for the owner's other site. Plain link, no third-party
 * script or image (CSP stays 'self'); UTM tags let GA on frugaldomain.site
 * attribute the visits.
 */
const target = (locale: Locale, placement: string) => {
  const url = new URL(
    locale === 'ar' ? '/ar/' : '/',
    'https://frugaldomain.site',
  )
  url.searchParams.set('utm_source', 'frugaldomain.online')
  url.searchParams.set('utm_medium', 'banner')
  url.searchParams.set('utm_campaign', 'cross_promo')
  url.searchParams.set('utm_content', placement)
  return url.href
}

export function PromoBanner({
  locale,
  placement,
  compact = false,
}: {
  locale: Locale
  placement: 'home' | 'tool'
  compact?: boolean
}) {
  const id = `promo-${placement}`
  return (
    <aside className={compact ? 'promo compact' : 'promo'} aria-labelledby={id}>
      <div className="promo-copy">
        <span className="promo-eyebrow">{t(locale, 'promoEyebrow')}</span>
        <h2 id={id}>{t(locale, 'promoTitle')}</h2>
        <p>{t(locale, 'promoBody')}</p>
      </div>
      {!compact && (
        <ul className="promo-points">
          {(
            [
              'promoPoint1',
              'promoPoint2',
              'promoPoint3',
              'promoPoint4',
            ] as const
          ).map((key) => (
            <li key={key}>{t(locale, key)}</li>
          ))}
        </ul>
      )}
      <a
        className="button"
        href={target(locale, placement)}
        rel="noopener"
        hrefLang={locale}
      >
        {t(locale, 'promoCta')}
        <span aria-hidden="true">{locale === 'ar' ? ' ←' : ' →'}</span>
      </a>
    </aside>
  )
}
