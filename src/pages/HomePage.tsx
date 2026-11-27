import { toolContent, toolSlugs } from '../content/tools.ts'
import { upcomingTools } from '../content/upcoming.ts'
import { t, type Locale } from '../i18n.ts'
import { pathFor } from '../routes.ts'

export function HomePage({ locale }: { locale: Locale }) {
  return (
    <>
      <section className="hero">
        <h1>{t(locale, 'homeTitle')}</h1>
        <p className="lead">{t(locale, 'homeIntro')}</p>
      </section>
      <section aria-labelledby="all-tools">
        <h2 id="all-tools">{t(locale, 'allTools')}</h2>
        <ul className="card-grid">
          {toolSlugs.map((slug) => {
            const content = toolContent[locale][slug]
            return (
              <li key={slug} className="card">
                <h3>
                  <a href={pathFor({ kind: 'tool', locale, slug })}>
                    {content.name}
                  </a>
                </h3>
                <p>{content.description}</p>
              </li>
            )
          })}
        </ul>
      </section>
      <section aria-labelledby="ai-tools">
        <h2 id="ai-tools">{t(locale, 'aiToolsTitle')}</h2>
        <ul className="card-grid">
          {upcomingTools[locale].map((tool) => (
            <li key={tool.id} className="card card-soon">
              <h3>{tool.name}</h3>
              <p>{tool.summary}</p>
              <span className="badge">{t(locale, 'comingSoon')}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
