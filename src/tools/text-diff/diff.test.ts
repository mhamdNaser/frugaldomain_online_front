import { describe, expect, test } from 'vitest'
import {
  diffText,
  diffWords,
  MAX_LINES,
  myers,
  normaliseJson,
  toUnified,
} from './diff.ts'

const lcsLength = (a: number[], b: number[]) => {
  const t = Array.from({ length: a.length + 1 }, () =>
    new Array<number>(b.length + 1).fill(0),
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      t[i]![j] =
        a[i] === b[j]
          ? t[i + 1]![j + 1]! + 1
          : Math.max(t[i + 1]![j]!, t[i]![j + 1]!)
  return t[0]![0]!
}

describe('myers', () => {
  test('produces a minimal, valid edit script (randomised)', () => {
    let seed = 7
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2 ** 31) % 4
    for (let round = 0; round < 200; round++) {
      const a = Array.from({ length: rand() * 3 }, rand)
      const b = Array.from({ length: rand() * 3 }, rand)
      const edits = myers(a, b, 1000)!
      // Replaying the script rebuilds both sides.
      expect(edits.filter((e) => e.op !== 'add').map((e) => a[e.a])).toEqual(a)
      expect(edits.filter((e) => e.op !== 'del').map((e) => b[e.b])).toEqual(b)
      for (const e of edits) if (e.op === 'eq') expect(a[e.a]).toBe(b[e.b])
      const eq = edits.filter((e) => e.op === 'eq').length
      expect(eq).toBe(lcsLength(a, b))
    }
  })
  test('returns null beyond the edit cap', () => {
    expect(myers([1, 2, 3], [4, 5, 6], 2)).toBeNull()
    expect(myers([1, 2, 3], [4, 5, 6], 6)).not.toBeNull()
  })
})

describe('diffText', () => {
  test('pairs a rewritten line and marks the changed word', () => {
    const r = diffText(
      'a\nthe gateway is down\nc',
      'a\nthe gateway is unavailable\nc\nd',
    )
    if (!r.ok) throw new Error()
    expect(r.summary).toEqual({
      added: 1,
      removed: 0,
      changed: 1,
      unchanged: 2,
    })
    const changed = r.rows.find((x) => x.type === 'changed')!
    expect(changed.type === 'changed' && changed.words).toEqual([
      { type: 'eq', text: 'the gateway is ' },
      { type: 'del', text: 'down' },
      { type: 'add', text: 'unavailable' },
    ])
  })
  test('unrelated neighbours are not paired', () => {
    const r = diffText('alpha beta gamma', 'one two three')
    expect(r.ok && r.summary).toMatchObject({
      added: 1,
      removed: 1,
      changed: 0,
    })
  })
  test('ignore options', () => {
    expect(diffText('Hello  World', 'hello world').ok).toBe(true)
    const r1 = diffText('Hello  World', ' hello world', {
      ignoreCase: true,
      ignoreWhitespace: true,
    })
    expect(r1.ok && r1.identical).toBe(true)
    const r2 = diffText('a\n\nb', 'a\nb\n', { ignoreBlankLines: true })
    expect(r2.ok && r2.identical).toBe(true)
    const r3 = diffText('a\r\nb', 'a\nb')
    expect(r3.ok && r3.identical).toBe(true)
  })
  test('caps lines and edits', () => {
    const many = 'x\n'.repeat(MAX_LINES)
    expect(diffText(many, '')).toEqual({ ok: false, error: 'tooManyLines' })
    const a = Array.from({ length: 3000 }, (_, i) => `a${i}`).join('\n')
    const b = Array.from({ length: 3000 }, (_, i) => `b${i}`).join('\n')
    expect(diffText(a, b)).toEqual({ ok: false, error: 'tooManyEdits' })
  })
  test('large but similar inputs stay fast', () => {
    const base = Array.from({ length: 19000 }, (_, i) => `line ${i}`)
    const changed = [...base]
    for (let i = 50; i < 19000; i += 100) changed[i] = `edited ${i}`
    const t0 = performance.now()
    const r = diffText(base.join('\n'), changed.join('\n'))
    expect(r.ok && r.summary.changed).toBe(190)
    expect(performance.now() - t0).toBeLessThan(3000)
  })
})

test('unified patch has proper hunk headers', () => {
  const a = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'].join('\n')
  const b = ['1', '2', '3', '4', 'five', '6', '7', '8', '9', '10', '11'].join(
    '\n',
  )
  const r = diffText(a, b)
  if (!r.ok) throw new Error()
  expect(toUnified(r.rows)).toBe(
    [
      '--- before',
      '+++ after',
      '@@ -2,9 +2,10 @@',
      ' 2',
      ' 3',
      ' 4',
      '-5',
      '+five',
      ' 6',
      ' 7',
      ' 8',
      ' 9',
      ' 10',
      '+11',
    ].join('\n'),
  )
  const r2 = diffText('', 'x')
  if (!r2.ok) throw new Error()
  expect(toUnified(r2.rows)).toBe(
    '--- before\n+++ after\n@@ -1,1 +1,1 @@\n-\n+x',
  )
  const r3 = diffText('same', 'same')
  expect(r3.ok && toUnified(r3.rows)).toBe('')
})

test('diffWords and JSON normalisation', () => {
  expect(diffWords('a b', 'a c')).toEqual([
    { type: 'eq', text: 'a ' },
    { type: 'del', text: 'b' },
    { type: 'add', text: 'c' },
  ])
  expect(normaliseJson('{"b":1,"a":[2]}')).toBe(
    '{\n  "a": [\n    2\n  ],\n  "b": 1\n}',
  )
  expect(normaliseJson('{bad')).toBeNull()
})

test('worst-case rewritten block stays bounded', () => {
  const long = (p: string, i: number) => `${p}${i} ` + 'word '.repeat(100)
  const a = Array.from({ length: 1000 }, (_, i) => long('a', i)).join('\n')
  const b = Array.from({ length: 1000 }, (_, i) => long('b', i)).join('\n')
  const t0 = performance.now()
  const r = diffText(a, b)
  expect(r.ok).toBe(true)
  expect(performance.now() - t0).toBeLessThan(3000)
})
