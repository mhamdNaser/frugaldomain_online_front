import { describe, expect, test } from 'vitest'
import {
  commitVersion,
  createPrompt,
  exportPrompts,
  fillPrompt,
  filterPrompts,
  findVariables,
  importPrompts,
  loadPrompts,
  MAX_VERSIONS,
  missingVariables,
  parseTags,
  restoreVersion,
  sanitizeList,
  savePrompts,
  starterPrompts,
  STORAGE_KEY,
} from './library.ts'

const NOW = '2026-11-28T10:00:00.000Z'

describe('variables', () => {
  test('found once each, in order, spaces allowed', () => {
    expect(
      findVariables('{{a}} {{ b.c }} {{a}} {{x-y}} {{ bad name }}'),
    ).toEqual(['a', 'b.c', 'x-y'])
  })
  test('fill replaces filled ones and keeps the rest visible', () => {
    expect(fillPrompt('Hi {{ name }}, {{x}}', { name: 'سارة', x: '' })).toBe(
      'Hi سارة, {{x}}',
    )
    expect(missingVariables('{{a}} {{b}}', { a: '1' })).toEqual(['b'])
  })
})

describe('starters', () => {
  test('deterministic in both languages with the same variables', () => {
    const en = starterPrompts('en')
    const ar = starterPrompts('ar')
    expect(en).toEqual(starterPrompts('en'))
    expect(en.map((p) => p.id)).toEqual(ar.map((p) => p.id))
    en.forEach((p, i) =>
      expect(findVariables(ar[i]!.body)).toEqual(findVariables(p.body)),
    )
  })
})

describe('versions', () => {
  test('commit only when the body changed; capped; restore is undoable', () => {
    let list = starterPrompts('en')
    const id = list[0]!.id
    const original = list[0]!.body
    expect(commitVersion(list, id, original, NOW)[0]!.versions).toEqual([])

    list = list.map((p) => (p.id === id ? { ...p, body: 'v2' } : p))
    list = commitVersion(list, id, original, NOW)
    expect(list[0]!.versions).toEqual([{ body: original, savedAt: NOW }])

    list = restoreVersion(list, id, 0, NOW)
    expect(list[0]!.body).toBe(original)
    expect(list[0]!.versions.map((v) => v.body)).toEqual(['v2'])

    for (let i = 0; i < 15; i++) list = commitVersion(list, id, `old ${i}`, NOW)
    expect(list[0]!.versions).toHaveLength(MAX_VERSIONS)
  })
})

describe('storage and import', () => {
  const memory = (): Storage => {
    const data = new Map<string, string>()
    return {
      getItem: (k) => data.get(k) ?? null,
      setItem: (k, v) => void data.set(k, v),
      removeItem: (k) => void data.delete(k),
      clear: () => data.clear(),
      key: () => null,
      get length() {
        return data.size
      },
    }
  }

  test('round trip, and junk in storage is ignored', () => {
    const s = memory()
    expect(loadPrompts(s)).toBeNull()
    expect(savePrompts(s, starterPrompts('ar'))).toBe(true)
    expect(loadPrompts(s)).toEqual(starterPrompts('ar'))
    s.setItem(STORAGE_KEY, '{nope')
    expect(loadPrompts(s)).toBeNull()
    s.setItem(STORAGE_KEY, JSON.stringify([1, null, { title: 42 }]))
    expect(loadPrompts(s)).toBeNull()
  })

  test('a throwing storage does not break', () => {
    const broken = {
      getItem: () => {
        throw new Error('denied')
      },
      setItem: () => {
        throw new Error('quota')
      },
    } as unknown as Storage
    expect(loadPrompts(broken)).toBeNull()
    expect(savePrompts(broken, [])).toBe(false)
  })

  test('sanitising caps fields and fixes ids', () => {
    const [p] = sanitizeList([
      {
        id: '<img onerror=x>',
        title: 'x'.repeat(500),
        body: 'b',
        tags: ['a', 'a', 3, ' b '],
      },
    ])
    expect(p!.id).toMatch(/^p_/)
    expect(p!.title).toHaveLength(200)
    expect(p!.tags).toEqual(['a', 'b'])
  })

  test('import merges by title, re-import does not duplicate', () => {
    const base = starterPrompts('en')
    const file = exportPrompts(
      [
        { ...base[0]!, body: 'changed {{x}}' },
        { ...base[1]!, id: 'other', title: 'Brand new' },
      ],
      NOW,
    )
    const first = importPrompts(base, file, NOW)
    expect(first).toMatchObject({ ok: true, added: 1, updated: 1 })
    if (!first.ok) return
    expect(first.prompts).toHaveLength(5)
    expect(first.prompts[0]!.body).toBe('changed {{x}}')
    expect(first.prompts[0]!.versions[0]!.body).toBe(base[0]!.body)
    const again = importPrompts(first.prompts, file, NOW)
    expect(again.ok && again.prompts).toHaveLength(5)
    expect(importPrompts(base, 'nope', NOW)).toEqual({
      ok: false,
      error: 'notJson',
    })
    expect(importPrompts(base, '{"a":1}', NOW)).toEqual({
      ok: false,
      error: 'noPrompts',
    })
  })
})

describe('list helpers', () => {
  test('tags accept Arabic commas; search and tag filter', () => {
    expect(parseTags('مراجعة، backend, , review')).toEqual([
      'مراجعة',
      'backend',
      'review',
    ])
    const list = starterPrompts('en')
    expect(filterPrompts(list, 'DIFF', null).map((p) => p.id)).toEqual([
      'starter-1',
    ])
    expect(filterPrompts(list, '', 'debugging')).toHaveLength(1)
    expect(
      createPrompt(list, { title: 't', body: '' }, NOW)!.prompts,
    ).toHaveLength(5)
  })
})
