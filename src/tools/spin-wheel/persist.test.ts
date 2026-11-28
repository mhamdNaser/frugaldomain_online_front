import { expect, test } from 'vitest'
import { MAX_ENTRIES } from './engine.ts'
import { decodeEntries, decodeShare, encodeShare } from './persist.ts'

test('share links round-trip Arabic, emoji and weights', () => {
  const entries = [
    { id: '1', label: 'سارة', weight: 1 },
    { id: '2', label: 'Tom 🎉', weight: 4 },
  ]
  const decoded = decodeShare(`#w=${encodeShare(entries)}`)
  expect(decoded?.map((e) => [e.label, e.weight])).toEqual([
    ['سارة', 1],
    ['Tom 🎉', 4],
  ])
})

test('hostile or broken links are rejected or sanitised, never thrown', () => {
  expect(decodeShare('#w=%%%not-base64')).toBeNull()
  expect(decodeShare('#nothing')).toBeNull()
  expect(decodeEntries({ evil: true })).toBeNull()
  const sanitised = decodeEntries([
    ['<img src=x onerror=alert(1)>', 999],
    [42, 1],
    ['   ', 1],
    ['ok', -5],
  ])
  // Labels are rendered as text by React (no HTML), weights are clamped.
  expect(sanitised?.map((e) => [e.label, e.weight])).toEqual([
    ['<img src=x onerror=alert(1)>', 10],
    ['ok', 1],
  ])
  const many = Array.from({ length: 500 }, (_, i) => [`e${i}`, 1])
  expect(decodeEntries(many)).toHaveLength(MAX_ENTRIES)
})
