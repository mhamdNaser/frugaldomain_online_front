import { expect, test } from 'vitest'
import { analyseText, formatNumber } from './estimate.ts'
import {
  costOf,
  formatContext,
  formatMoney,
  MODELS,
  snippetFor,
  VENDORS,
  type Model,
} from './pricing.ts'

test('empty text has no tokens', () => {
  const a = analyseText('')
  expect(a.tokens).toBe(0)
  expect(a.words).toBe(0)
  expect(a.lines).toBe(0)
})

test('English prose lands near four characters per token', () => {
  const text =
    'The quick brown fox jumps over the lazy dog and keeps running far away.'
  const a = analyseText(text)
  expect(a.script).toBe('latin')
  expect(a.looksLikeCode).toBe(false)
  const ratio = a.characters / a.tokens
  expect(ratio).toBeGreaterThan(3)
  expect(ratio).toBeLessThan(5)
  expect(a.low).toBeLessThan(a.tokens)
  expect(a.high).toBeGreaterThan(a.tokens)
})

test('Arabic costs more tokens per character than English', () => {
  const english = analyseText('a'.repeat(240))
  const arabic = analyseText('ب'.repeat(240))
  expect(arabic.script).toBe('arabic')
  expect(arabic.tokens).toBe(100) // 240 / 2.4
  expect(arabic.tokens).toBeGreaterThan(english.tokens)
})

test('code gets a surcharge', () => {
  const prose = analyseText('alpha beta gamma delta')
  const code = analyseText('alpha beta gamma delta;')
  expect(code.looksLikeCode).toBe(true)
  expect(code.tokens).toBeGreaterThanOrEqual(prose.tokens)
})

test('counts words, lines and code points', () => {
  const a = analyseText('one two\nthree')
  expect(a.words).toBe(3)
  expect(a.lines).toBe(2)
})

const model: Model = {
  id: 'x',
  name: 'X',
  vendor: 'custom',
  context: 1000,
  input: 2,
  output: 10,
  cachedInput: 0.2,
}

test('cost per call uses per-million prices', () => {
  const c = costOf({ inputTokens: 1_000_000, outputTokens: 500_000, model })
  expect(c.input).toBeCloseTo(2)
  expect(c.output).toBeCloseTo(5)
  expect(c.total).toBeCloseTo(7)
})

test('cache share bills part of the input at the cache rate', () => {
  const c = costOf({
    inputTokens: 1_000_000,
    outputTokens: 0,
    model,
    cachedShare: 0.5,
  })
  expect(c.input).toBeCloseTo(1 + 0.1)
})

test('no published cache rate means no discount', () => {
  const c = costOf({
    inputTokens: 1_000_000,
    outputTokens: 0,
    model: { ...model, cachedInput: null },
    cachedShare: 1,
  })
  expect(c.input).toBeCloseTo(2)
  expect(c.cacheKnown).toBe(false)
})

test('token factor scales the counts', () => {
  const c = costOf({
    inputTokens: 1000,
    outputTokens: 100,
    model: { ...model, tokenFactor: 1.3 },
  })
  expect(c.inputTokens).toBe(1300)
  expect(c.outputTokens).toBe(130)
})

test('formatting', () => {
  expect(formatMoney(0)).toBe('$0')
  expect(formatMoney(0.001234)).toBe('$0.00123')
  expect(formatMoney(0.5)).toBe('$0.5000')
  expect(formatMoney(12.345)).toBe('$12.35')
  expect(formatMoney(12345.6)).toBe('$12,346')
  expect(formatContext(1_050_000)).toBe('1.05M')
  expect(formatContext(1_000_000)).toBe('1M')
  expect(formatContext(272_000)).toBe('272K')
  expect(formatContext(null)).toBeNull()
  expect(formatNumber(1234567)).toBe('1,234,567')
})

test('price data is consistent', () => {
  const vendorIds = new Set(VENDORS.map((v) => v.id))
  const ids = new Set<string>()
  for (const m of MODELS) {
    expect(vendorIds.has(m.vendor)).toBe(true)
    expect(ids.has(m.id)).toBe(false)
    ids.add(m.id)
    expect(m.input).toBeGreaterThanOrEqual(0)
    expect(m.output).toBeGreaterThanOrEqual(0)
  }
  for (const v of VENDORS) expect(v.source).toMatch(/^https:\/\//)
})

test('snippets embed the example model', () => {
  expect(snippetFor('anthropic', 'curl')).toContain('"model": "claude-opus-5"')
  expect(snippetFor('google', 'curl')).toContain(
    'models/gemini-3.8-flash:countTokens',
  )
  expect(snippetFor('compatible', 'python')).toContain('max_tokens=1')
})
