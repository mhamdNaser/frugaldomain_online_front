import { lazy, Suspense } from 'react'
import { related, toolContent, type ToolSlug } from '../content/tools.ts'
import { t, type Locale } from '../i18n.ts'
import { pathFor } from '../routes.ts'
import { FavoriteButton } from './FavoriteButton.tsx'

// One chunk per tool, so a page only downloads the tool it shows.
const widgets = {
  'image-compressor': lazy(() => import('../tools/ImageCompressor.tsx')),
  'qr-code-generator': lazy(() => import('../tools/QrCodeGenerator.tsx')),
} satisfies Record<ToolSlug, unknown>

export function ToolPage({ locale, slug }: { locale: Locale; slug: ToolSlug }) {
  const content = toolContent[locale][slug]
  const Widget = widgets[slug]
  return (
    <article>
      <nav aria-label={t(locale, 'breadcrumb')} className="breadcrumb">
        <ol>
          <li>
            <a href={pathFor({ kind: 'home', locale })}>{t(locale, 'home')}</a>
          </li>
          <li aria-current="page">{content.name}</li>
        </ol>
      </nav>
      <h1>{content.h1}</h1>
      <p className="lead">{content.intro}</p>
      <FavoriteButton locale={locale} slug={slug} />

      <section className="tool-panel" aria-label={content.name}>
        <Suspense fallback={<output>{t(locale, 'loadingTool')}</output>}>
          <Widget locale={locale} />
        </Suspense>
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

      <section aria-labelledby="related">
        <h2 id="related">{t(locale, 'relatedTools')}</h2>
        <ul>
          {related[slug].map((other) => (
            <li key={other}>
              <a href={pathFor({ kind: 'tool', locale, slug: other })}>
                {toolContent[locale][other].name}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
