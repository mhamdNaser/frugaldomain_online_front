import { t } from '../i18n.ts'

/** Served by Apache for every unknown URL (status 404), so it is bilingual. */
export function NotFoundPage() {
  return (
    <main id="main" className="container not-found">
      <section lang="en" dir="ltr">
        <h1>{t('en', 'notFoundTitle')}</h1>
        <p>{t('en', 'notFoundBody')}</p>
        <a href="/en/">{t('en', 'home')}</a>
      </section>
      <section lang="ar" dir="rtl">
        <h2>{t('ar', 'notFoundTitle')}</h2>
        <p>{t('ar', 'notFoundBody')}</p>
        <a href="/ar/">{t('ar', 'home')}</a>
      </section>
    </main>
  )
}
