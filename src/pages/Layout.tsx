import type { ReactNode } from 'react'
import { analyticsId } from '../analytics.ts'
import { categories } from '../content/tools.ts'
import { categoryKey, t, type Locale, type UiKey } from '../i18n.ts'
import {
  pathFor,
  withLocale,
  type AccountPage,
  type Route,
  type SitePage,
} from '../routes.ts'
import { ConsentBanner } from './ConsentBanner.tsx'
import { Logo } from './Logo.tsx'
import { SocialLinks } from './SocialLinks.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

const headerPages: [SitePage, UiKey][] = [
  ['about', 'navAbout'],
  ['faq', 'navFaq'],
  ['contact', 'navContact'],
]
const legalLinks: [SitePage, UiKey][] = [
  ['privacy', 'privacyLink'],
  ['terms', 'termsLink'],
]
const accountLinks: [AccountPage, UiKey][] = [
  ['login', 'loginTitle'],
  ['register', 'registerTitle'],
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
  const home = pathFor({ kind: 'home', locale })
  const pageLink = (page: SitePage, label: UiKey) => (
    <a
      href={pathFor({ kind: 'page', locale, page })}
      aria-current={
        route.kind === 'page' && route.page === page ? 'page' : undefined
      }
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
          <Logo href={home} />
          <nav className="header-links" aria-label={t(locale, 'footerSite')}>
            {headerPages.map(([page, label]) => (
              <span key={page}>{pageLink(page, label)}</span>
            ))}
          </nav>
          <div className="header-actions">
            <a className="button" href={`${home}#tools`}>
              {t(locale, 'browseTools')}
            </a>
            <a
              className="button-outline"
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
            <ThemeToggle locale={locale} />
          </div>
        </div>
      </header>

      <main id="main" className="container" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <Logo href={home} />
              <p>{t(locale, 'homeDescription')}</p>
            </div>
            <SocialLinks />
          </div>
          <div className="footer-grid">
            <nav aria-labelledby="footer-tools">
              <h2 id="footer-tools">{t(locale, 'footerTools')}</h2>
              <ul>
                {categories.map((category) => (
                  <li key={category}>
                    <a href={`${home}#cat-${category}`}>
                      {t(locale, categoryKey[category])}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="footer-site">
              <h2 id="footer-site">{t(locale, 'footerSite')}</h2>
              <ul>
                {headerPages.map(([page, label]) => (
                  <li key={page}>{pageLink(page, label)}</li>
                ))}
              </ul>
            </nav>
            <nav aria-labelledby="footer-account">
              <h2 id="footer-account">{t(locale, 'footerAccount')}</h2>
              <ul>
                {accountLinks.map(([page, label]) => (
                  <li key={page}>
                    <a
                      href={pathFor({ kind: 'account', locale, page })}
                      rel="nofollow"
                    >
                      {t(locale, label)}
                    </a>
                  </li>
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
                  <ConsentBanner locale={locale} measurementId={analyticsId} />
                </li>
              </ul>
            </nav>
          </div>
        </div>
        <div className="container footer-bottom">
          {t(locale, 'copyright', { year: BUILD_YEAR })}
        </div>
      </footer>
    </>
  )
}
