import { describe, expect, test } from 'vitest'
import { locales } from '../i18n.ts'
import { sitePages } from '../routes.ts'
import { owner } from '../site.ts'
import { pageContent } from './pages.ts'

describe.each(locales)('%s site pages', (locale) => {
  const pages = sitePages.map((page) => pageContent[locale][page])

  test('search snippets fit and are unique', () => {
    for (const page of pages) {
      expect(page.title.length).toBeLessThanOrEqual(60)
      expect(page.description.length).toBeGreaterThanOrEqual(50)
      expect(page.description.length).toBeLessThanOrEqual(160)
    }
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length)
  })

  test('privacy policy names the real contact and the 12-month retention', () => {
    const text = JSON.stringify(pageContent[locale].privacy)
    expect(text).toContain(owner.email)
    expect(text).toContain('12')
  })

  test('no leftover claims from the old site (ads, subscriptions, refunds)', () => {
    const text = JSON.stringify(pageContent[locale]).toLowerCase()
    for (const word of ['adsense', 'subscription', 'refund', 'icons gallery'])
      expect(text).not.toContain(word)
  })
})
