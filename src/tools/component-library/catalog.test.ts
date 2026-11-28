import { describe, expect, test } from 'vitest'
import { CATEGORIES, catalog, filterCatalog, normalize } from './catalog.ts'
import { isSlug, slugFromHash } from './hash.ts'

// The exported templates, as text (Vite glob; nothing is shipped by this).
const templates = import.meta.glob<string>(
  '../../../public/components/*/template.html',
  { eager: true, query: '?raw', import: 'default' },
)
const templateOf = (slug: string) =>
  templates[`../../../public/components/${slug}/template.html`]

describe('catalog.json', () => {
  test('has 216 entries, 54 per category, with unique valid slugs', () => {
    expect(catalog).toHaveLength(216)
    const slugs = catalog.map((e) => e.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(isSlug(slug)).toBe(true)
    for (const c of CATEGORIES)
      expect(catalog.filter((e) => e.category === c)).toHaveLength(54)
  })

  test('every entry has bilingual copy and a matching template file', () => {
    for (const e of catalog) {
      expect(CATEGORIES).toContain(e.category)
      for (const locale of ['en', 'ar'] as const) {
        expect(e.name[locale].length).toBeGreaterThan(2)
        expect(e.summary[locale].length).toBeGreaterThan(10)
      }
      expect(e.name.ar).toMatch(/[؀-ۿ]/)
      for (const c of e.alsoIn ?? []) expect(CATEGORIES).toContain(c)
      expect(e.height).toBeGreaterThan(100)
      const html = templateOf(e.slug)
      expect(html, e.slug).toBeTypeOf('string')
      expect(new TextEncoder().encode(html).length).toBe(e.bytes)
    }
    expect(Object.keys(templates)).toHaveLength(catalog.length)
  })

  test('templates reference no remote resources', () => {
    for (const [file, html] of Object.entries(templates)) {
      expect(html, file).not.toMatch(
        /<(link|img|iframe|script|source|video|audio)b[^>]*\s(src|href)\s*=\s*["']?(https?:)?\/\//i,
      )
      expect(html, file).not.toMatch(/@import|url\(\s*["']?(https?:)?\/\//i)
      expect(html, file).not.toMatch(/b(fetch|XMLHttpRequest|sendBeacon)\s*\(/)
    }
  })

  test('the catalogue stays lean: no markup inside', () => {
    expect(JSON.stringify(catalog)).not.toMatch(/<(div|script|style)/i)
  })
})

describe('filterCatalog', () => {
  test('matches every word, in either language, and filters by category', () => {
    const users = filterCatalog(
      catalog,
      'users directory',
      'all',
      'catalogue',
      'en',
    )
    expect(users.map((e) => e.slug)).toContain('users-directory-table')
    const arabic = filterCatalog(
      catalog,
      'دليل المستخدمين',
      'all',
      'catalogue',
      'ar',
    )
    expect(arabic.map((e) => e.slug)).toContain('users-directory-table')
    const forms = filterCatalog(catalog, '', 'forms', 'catalogue', 'en')
    expect(forms).toHaveLength(54)
    expect(
      filterCatalog(catalog, 'zzzz-nothing', 'all', 'catalogue', 'en'),
    ).toEqual([])
  })

  test('alsoIn puts a table under dashboards too', () => {
    const dashboards = filterCatalog(
      catalog,
      '',
      'dashboards',
      'catalogue',
      'en',
    )
    expect(dashboards.map((e) => e.slug)).toContain('server-status-table')
  })

  test('sorts by localized name', () => {
    const sorted = filterCatalog(catalog, '', 'all', 'name', 'en')
    const names = sorted.map((e) => e.name.en)
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
  })

  test('normalize folds Arabic letter variants and diacritics', () => {
    expect(normalize('أُسعار')).toBe(normalize('اسعار'))
    expect(normalize('Café')).toBe('cafe')
  })
})

describe('slugFromHash', () => {
  test('reads only well-formed slugs', () => {
    expect(slugFromHash('#c=users-directory-table')).toBe(
      'users-directory-table',
    )
    expect(slugFromHash('#x=1&c=pricing-cards')).toBe('pricing-cards')
    expect(slugFromHash('')).toBeNull()
    expect(slugFromHash('#c=../secret')).toBeNull()
    expect(slugFromHash('#c=%E0%A4%A')).toBeNull()
    expect(slugFromHash('#c=Upper')).toBeNull()
  })
})
