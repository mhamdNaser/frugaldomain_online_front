import { describe, expect, test } from 'vitest'
import { locales } from '../i18n.ts'
import slugsJson from './tool-slugs.json'
import { catalog, related, toolSlugs, toolText } from './tools.ts'

const details = await Promise.all(
  toolSlugs.map(
    async (slug) =>
      [slug, (await import(`../tools/${slug}/content.ts`)).details] as const,
  ),
)

describe.each(locales)('%s tool content', (locale) => {
  const pages = toolSlugs.map((slug) => toolText(locale, slug))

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

  test('names and h1s are unique; intros are substantial', () => {
    expect(new Set(pages.map((p) => p.name)).size).toBe(pages.length)
    expect(new Set(pages.map((p) => p.h1)).size).toBe(pages.length)
    for (const page of pages) expect(page.intro.length).toBeGreaterThan(80)
  })

  test.each(details)('%s has the required sections filled', (_slug, d) => {
    const page = d[locale]
    expect(page.steps.length).toBeGreaterThanOrEqual(3)
    expect(page.limits.length).toBeGreaterThanOrEqual(2)
    expect(page.examples.length).toBeGreaterThanOrEqual(1)
    expect(page.faq.length).toBeGreaterThanOrEqual(2)
  })
})

test('every tool has a non-empty icon path', () => {
  for (const slug of toolSlugs) expect(catalog[slug].icon).toMatch(/^M/)
})

test('related tools never point to themselves and exist', () => {
  for (const slug of toolSlugs) {
    expect(related(slug)).not.toContain(slug)
    expect(related(slug).length).toBeGreaterThan(0)
  }
})

test('tool-slugs.json (shared with the backend) matches the catalogue', () => {
  expect([...slugsJson].sort()).toEqual([...toolSlugs].sort())
})
