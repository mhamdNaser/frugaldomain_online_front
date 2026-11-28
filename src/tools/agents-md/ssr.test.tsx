// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import { details } from './content.ts'
import { meta } from './meta.ts'
import Widget from './AgentsMdGenerator.tsx'

test.each(['en', 'ar'] as const)(
  'prerenders without browser APIs (%s)',
  (locale) => {
    const html = renderToString(<Widget locale={locale} />)
    expect(html.length).toBeGreaterThan(500)
    expect(html).not.toMatch(/\sstyle=/)
  },
)

test.each(['en', 'ar'] as const)(
  'meta and content meet the contract (%s)',
  (locale) => {
    const text = meta.text[locale]
    expect(text.title.length).toBeLessThanOrEqual(60)
    expect(text.description.length).toBeGreaterThanOrEqual(50)
    expect(text.description.length).toBeLessThanOrEqual(160)
    expect(text.intro.length).toBeGreaterThan(80)
    expect(meta.icon.startsWith('M')).toBe(true)
    const d = details[locale]
    expect(d.steps.length).toBeGreaterThanOrEqual(3)
    expect(d.limits.length).toBeGreaterThanOrEqual(2)
    expect(d.examples.length).toBeGreaterThanOrEqual(1)
    expect(d.faq.length).toBeGreaterThanOrEqual(2)
  },
)
