import { Suspense } from 'react'
import {
  related,
  toolSlugs,
  toolText,
  type ToolSlug,
} from '../content/tools.ts'
import { t, type Locale } from '../i18n.ts'
import { pathFor } from '../routes.ts'
import { toolBody, type BodyProps, type ToolChunk } from '../tools/registry.tsx'
import { FavoriteButton } from './FavoriteButton.tsx'
import { PromoBanner } from './PromoBanner.tsx'

/** Everything below the intro: ships with the tool's own chunk. */
function ToolSections({
  locale,
  slug,
  Widget,
  details,
}: BodyProps & ToolChunk) {
  const content = details[locale]
  const name = toolText(locale, slug).name
  return (
    <>
      <section className="tool-panel" aria-label={name}>
        <Widget locale={locale} />
      </section>

      <section aria-labelledby="how">
        <h2 id="how">{t(locale, 'howToUse')}</h2>
        <ol>
          {content.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">{t(locale, 'formatsAndLimits')}</h2>
        <ul>
          {content.limits.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="examples">
        <h2 id="examples">{t(locale, 'examples')}</h2>
        <ul>
          {content.examples.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="faq">
        <h2 id="faq">{t(locale, 'faq')}</h2>
        {content.faq.map(({ q, a }) => (
          <div key={q} className="faq-item">
            <h3>{q}</h3>
            <p>{a}</p>
          </div>
        ))}
      </section>
    </>
  )
}

// Created once per slug at module load, so each keeps a stable lazy type.
const bodies = Object.fromEntries(
  toolSlugs.map((slug) => [slug, toolBody(slug, ToolSections)]),
) as Record<ToolSlug, ReturnType<typeof toolBody>>

export function ToolPage({ locale, slug }: { locale: Locale; slug: ToolSlug }) {
  const text = toolText(locale, slug)
  const Body = bodies[slug]
  return (
    <article>
      <nav aria-label={t(locale, 'breadcrumb')} className="breadcrumb">
        <ol>
          <li>
            <a href={pathFor({ kind: 'home', locale })}>{t(locale, 'home')}</a>
          </li>
          <li aria-current="page">{text.name}</li>
        </ol>
      </nav>
      <h1>{text.h1}</h1>
      <p className="lead">{text.intro}</p>
      <FavoriteButton locale={locale} slug={slug} />

      <Suspense
        fallback={
          <section className="tool-panel" aria-label={text.name}>
            <output>{t(locale, 'loadingTool')}</output>
          </section>
        }
      >
        <Body locale={locale} slug={slug} />
      </Suspense>

      <section aria-labelledby="related">
        <h2 id="related">{t(locale, 'relatedTools')}</h2>
        <ul>
          {related(slug).map((other) => (
            <li key={other}>
              <a href={pathFor({ kind: 'tool', locale, slug: other })}>
                {toolText(locale, other).name}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <PromoBanner locale={locale} placement="tool" compact />
    </article>
  )
}
