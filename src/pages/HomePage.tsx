import { useState } from 'react'
import {
  catalog,
  categories,
  slugsIn,
  toolSlugs,
  toolText,
} from '../content/tools.ts'
import { upcomingTools } from '../content/upcoming.ts'
import { categoryKey, t, type Locale } from '../i18n.ts'
import { pathFor } from '../routes.ts'
import { PromoBanner } from './PromoBanner.tsx'

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function HomePage({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState('')
  const needle = query.trim().toLocaleLowerCase(locale)
  const matches = new Set(
    toolSlugs.filter((slug) => {
      const c = toolText(locale, slug)
      return `${c.name} ${c.description}`
        .toLocaleLowerCase(locale)
        .includes(needle)
    }),
  )

  return (
    <>
      <section className="hero">
        <span className="pill">{t(locale, 'heroPill')}</span>
        <h1>
          {t(locale, 'heroTitle')}{' '}
          <span className="accent">{t(locale, 'heroTitleAccent')}</span>
        </h1>
        <p className="lead">{t(locale, 'heroLead')}</p>
        <search className="search">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <circle
              cx="11"
              cy="11"
              r="7"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="m20 20-3.5-3.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <label htmlFor="tool-search" className="visually-hidden">
            {t(locale, 'searchLabel')}
          </label>
          <input
            id="tool-search"
            type="search"
            value={query}
            placeholder={t(locale, 'searchPlaceholder')}
            autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
          />
        </search>
      </section>

      <section className="stats" aria-label={t(locale, 'footerSite')}>
        <div>
          <strong>{toolSlugs.length}</strong>
          <span>{t(locale, 'statTools')}</span>
        </div>
        <div>
          <strong>2</strong>
          <span>{t(locale, 'statLanguages')}</span>
        </div>
        <div>
          <strong>0</strong>
          <span>{t(locale, 'statUploads')}</span>
        </div>
        <div>
          <strong>100%</strong>
          <span>{t(locale, 'statFree')}</span>
        </div>
      </section>

      <section id="tools" aria-labelledby="all-tools">
        <h2 id="all-tools" className="visually-hidden">
          {t(locale, 'allTools')}
        </h2>
        {categories.map((category) => {
          const slugs = slugsIn(category).filter((slug) => matches.has(slug))
          const soon = category === 'ai' && !needle ? upcomingTools[locale] : []
          if (slugs.length === 0 && soon.length === 0) return null
          return (
            <section
              key={category}
              id={`cat-${category}`}
              aria-labelledby={`cat-${category}-title`}
              className="tool-group"
            >
              <h2 id={`cat-${category}-title`}>
                {t(locale, categoryKey[category])}
              </h2>
              <ul className="card-grid">
                {slugs.map((slug) => {
                  const content = toolText(locale, slug)
                  return (
                    <li key={slug} className="card">
                      <span className="card-icon">
                        <Icon d={catalog[slug].icon} />
                      </span>
                      <h3>
                        <a href={pathFor({ kind: 'tool', locale, slug })}>
                          {content.name}
                        </a>
                      </h3>
                      <p>{content.description}</p>
                      <span className="card-more" aria-hidden="true">
                        {t(locale, 'openTool')} {locale === 'ar' ? '←' : '→'}
                      </span>
                    </li>
                  )
                })}
                {soon.map((tool) => (
                  <li key={tool.id} className="card card-soon">
                    <h3>{tool.name}</h3>
                    <p>{tool.summary}</p>
                    <span className="badge">{t(locale, 'comingSoon')}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
        <div aria-live="polite">
          {matches.size === 0 && (
            <p className="empty-search">{t(locale, 'noResults', { query })}</p>
          )}
        </div>
      </section>

      <PromoBanner locale={locale} placement="home" />

      <section className="panel split" aria-labelledby="private">
        <div>
          <h2 id="private">{t(locale, 'privateTitle')}</h2>
          <p className="lead">{t(locale, 'privateBody')}</p>
          <a
            className="button"
            href={pathFor({ kind: 'page', locale, page: 'privacy' })}
          >
            {t(locale, 'learnMore')}
          </a>
        </div>
        <ul className="checklist">
          {(
            [
              'privatePoint1',
              'privatePoint2',
              'privatePoint3',
              'privatePoint4',
            ] as const
          ).map((key) => (
            <li key={key}>{t(locale, key)}</li>
          ))}
        </ul>
      </section>
    </>
  )
}
