import { expect, test } from 'vitest'
import { appRoutes, publicRoutes } from './routes.ts'
import { pageHead, renderHeadTags, serializeJsonLd } from './seo.ts'

test('tool page head: self canonical, reciprocal hreflang, rtl for Arabic', () => {
  const head = pageHead({
    kind: 'tool',
    locale: 'ar',
    slug: 'image-compressor',
  })
  expect(head.dir).toBe('rtl')
  expect(head.canonical).toMatch(/\/ar\/tools\/image-compressor$/)
  expect(head.alternates.map((a) => a.hreflang)).toEqual([
    'en',
    'ar',
    'x-default',
  ])
  expect(head.alternates.find((a) => a.hreflang === 'ar')?.href).toBe(
    head.canonical,
  )
  expect(head.alternates.find((a) => a.hreflang === 'x-default')?.href).toMatch(
    /\/en\/tools\/image-compressor$/,
  )
})

test('titles are unique everywhere; descriptions unique on indexable pages', () => {
  const all = [...publicRoutes(), ...appRoutes()].map(pageHead)
  expect(new Set(all.map((h) => h.title)).size).toBe(all.length)
  const indexable = publicRoutes().map(pageHead)
  expect(new Set(indexable.map((h) => h.description)).size).toBe(
    indexable.length,
  )
})

test('JSON-LD cannot close its script tag', () => {
  expect(serializeJsonLd({ name: '</script><script>alert(1)' })).not.toContain(
    '</',
  )
})

test('head tags escape attribute values', () => {
  const head = {
    ...pageHead({ kind: 'home', locale: 'en' }),
    description: 'a"b<c',
  }
  expect(renderHeadTags(head)).toContain('content="a&quot;b&lt;c"')
})
