import { legalUpdated, pageContent } from '../content/pages.ts'
import { t, type Locale } from '../i18n.ts'
import type { SitePage } from '../routes.ts'
import { SocialLinks } from './SocialLinks.tsx'

/** About, FAQ, Privacy, Terms: headings + paragraphs/lists from content/pages.ts. */
export function InfoPage({ locale, page }: { locale: Locale; page: SitePage }) {
  const content = pageContent[locale][page]
  const legal = page === 'privacy' || page === 'terms'
  return (
    <article className="prose">
      <h1>{content.h1}</h1>
      <p className="lead">{content.intro}</p>
      {content.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.paragraphs?.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {section.list && (
            <ul>
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {page === 'about' && <SocialLinks />}
      {legal && (
        <p className="hint">
          {t(locale, 'lastUpdated', {
            date: new Intl.DateTimeFormat(locale, {
              dateStyle: 'long',
              timeZone: 'UTC',
            }).format(new Date(legalUpdated)),
          })}
        </p>
      )}
    </article>
  )
}
