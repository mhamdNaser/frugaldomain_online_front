import { describe, expect, test } from 'vitest'
import { locales } from '../i18n.ts'
import { related, toolContent, toolSlugs } from './tools.ts'

describe.each(locales)('%s tool content', (locale) => {
  const pages = toolSlugs.map((slug) => toolContent[locale][slug])

  test('titles fit in search results (≤ 60 chars) and are unique', () => {
    for (const page of pages) expect(page.title.length).toBeLessThanOrEqual(60)
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length)
  })

  test('descriptions are 50–160 chars and unique', () => {
    for (const page of pages) {
      expect(page.description.length).toBeGreaterThanOrEqual(50)
      expect(page.description.length).toBeLessThanOrEqual(160)
    }
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length)
  })

  test('every page has the required sections filled', () => {
    for (const page of pages) {
      expect(page.intro.length).toBeGreaterThan(80)
      expect(page.steps.length).toBeGreaterThanOrEqual(3)
      expect(page.limits.length).toBeGreaterThanOrEqual(2)
      expect(page.examples.length).toBeGreaterThanOrEqual(1)
      expect(page.faq.length).toBeGreaterThanOrEqual(2)
    }
  })
})

test('related tools never point to themselves', () => {
  for (const slug of toolSlugs) expect(related[slug]).not.toContain(slug)
})
