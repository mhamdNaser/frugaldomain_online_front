import type { ReactNode } from 'react'
import { gaMeasurementId } from '../analytics.ts'
import { toolContent, toolSlugs } from '../content/tools.ts'
import { t, type Locale, type UiKey } from '../i18n.ts'
import { pathFor, withLocale, type Route, type SitePage } from '../routes.ts'
import { ConsentBanner } from './ConsentBanner.tsx'
import { Logo } from './Logo.tsx'
import { SocialLinks } from './SocialLinks.tsx'

const headerPages: [SitePage, UiKey][] = [
  ['about', 'navAbout'],
  ['contact', 'navContact'],
]
const sitePagesLinks: [SitePage, UiKey][] = [
  ['about', 'navAbout'],
  ['faq', 'navFaq'],
  ['contact', 'navContact'],
]
const legalLinks: [SitePage, UiKey][] = [
  ['privacy', 'privacyLink'],
  ['terms', 'termsLink'],
]

export function Layout({
  route,
  children,
}: {
  route: Route
  children: ReactNode
}) {
  const { locale } = route
  const other: Locale = locale === 'en' ? 'ar' : 'en'
  const current = (page: SitePage) =>
    route.kind === 'page' && route.page === page ? 'page' : undefined
  const pageLink = (page: SitePage, label: UiKey) => (
    <a
      href={pathFor({ kind: 'page', locale, page })}
      aria-current={current(page)}
    >
      {t(locale, label)}
    </a>
  )

  return (
    <>
      <a className="skip-link" href="#main">
        {t(locale, 'skipToContent')}
      </a>
      <header className="site-header">
        <div className="container header-row">
          <Logo href={pathFor({ kind: 'home', locale })} />
          <nav className="header-nav" aria-label={t(locale, 'footerSite')}>
            {headerPages.map(([page, label]) => (
              <span key={page}>{pageLink(page, label)}</span>
            ))}
            <a
              href={pathFor({ kind: 'account', locale, page: 'overview' })}
              rel="nofollow"
            >
              {t(locale, 'account')}
            </a>
            <a
              className="lang-switch"
              href={pathFor(withLocale(route, other))}
              hrefLang={other}
              lang={other}
            >
              {t(locale, 'switchLanguage')}
            </a>
          </nav>
        </div>
      </header>
      <main id="main" className="container" tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-about">
            <Logo href={pathFor({ kind: 'home', locale })} />
            <p>{t(locale, 'footer')}</p>
          </div>
          <nav aria-labelledby="footer-tools">
            <h2 id="footer-tools">{t(locale, 'footerTools')}</h2>
            <ul>
              {toolSlugs.map((slug) => (
                <li key={slug}>
                  <a href={pathFor({ kind: 'tool', locale, slug })}>
                    {toolContent[locale][slug].name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-site">
            <h2 id="footer-site">{t(locale, 'footerSite')}</h2>
            <ul>
              {sitePagesLinks.map(([page, label]) => (
                <li key={page}>{pageLink(page, label)}</li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-legal">
            <h2 id="footer-legal">{t(locale, 'footerLegal')}</h2>
            <ul>
              {legalLinks.map(([page, label]) => (
                <li key={page}>{pageLink(page, label)}</li>
              ))}
              <li>
                <ConsentBanner
                  locale={locale}
                  measurementId={gaMeasurementId}
                />
              </li>
            </ul>
          </nav>
          <div>
            <h2>{t(locale, 'footerFollow')}</h2>
            <SocialLinks />
          </div>
        </div>
        <div className="container footer-bottom">
          {t(locale, 'copyright', { year: BUILD_YEAR })}
        </div>
      </footer>
    </>
  )
}
