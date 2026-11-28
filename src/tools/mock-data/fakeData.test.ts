import { describe, expect, test } from 'vitest'
import {
  DEFAULT_FIELDS,
  FIELDS,
  generateRows,
  identifier,
  MAX_ROWS,
  toBlob,
  toCsv,
  toJson,
  toNdjson,
  toSql,
  toTs,
  type GenerateOptions,
} from './fakeData.ts'

const base: GenerateOptions = {
  fields: DEFAULT_FIELDS,
  count: 5,
  script: 'ar',
  countryId: 'sy',
  seed: 'frugal',
}

describe('generateRows', () => {
  test('is deterministic for a seed and differs for another', () => {
    expect(generateRows(base)).toEqual(generateRows(base))
    expect(generateRows({ ...base, seed: 'other' })).not.toEqual(
      generateRows(base),
    )
  })

  test('the first rows do not depend on the total count', () => {
    expect(generateRows({ ...base, count: 50 }).slice(0, 5)).toEqual(
      generateRows(base),
    )
  })

  test('Arabic script, matching email, country-shaped phone', () => {
    const [row] = generateRows({ ...base, countryId: 'sa' })
    expect(row!.fullName).toMatch(/[؀-ۿ]/)
    expect(row!.phone).toMatch(/^\+966 5\d \d{3} \d{4}$/)
    expect(row!.email).toMatch(/^[a-z.-]+\d{2}@[a-z0-9]+\.[a-z]+$/)
  })

  test('Latin script writes the same kind of data in Latin letters', () => {
    const rows = generateRows({
      ...base,
      script: 'en',
      fields: FIELDS.map((f) => f.id),
    })
    for (const row of rows)
      for (const value of Object.values(row))
        expect(String(value)).not.toMatch(/[؀-ۿ]/)
  })

  test('caps the row count', () => {
    expect(generateRows({ ...base, fields: ['id'], count: 1e9 })).toHaveLength(
      MAX_ROWS,
    )
  })

  test('every field builds a value', () => {
    const [row] = generateRows({ ...base, fields: FIELDS.map((f) => f.id) })
    for (const f of FIELDS) expect(row![f.id]).not.toBeUndefined()
  })
})

describe('output', () => {
  const rows = [
    { id: 1, name: 'سارة "س"', note: "it's, ok", active: true },
    { id: 2, name: 'Omar', note: 'line\nbreak', active: false },
  ]
  const fields = ['id', 'name', 'note', 'active']

  test('JSON and NDJSON round-trip', () => {
    expect(JSON.parse(toJson(rows))).toEqual(rows)
    expect(
      toNdjson(rows)
        .split('\n')
        .map((l) => JSON.parse(l)),
    ).toEqual(rows)
  })

  test('CSV quotes per RFC 4180', () => {
    expect(toCsv(rows, fields)).toBe(
      'id,name,note,active\r\n1,"سارة ""س""","it\'s, ok",true\r\n2,Omar,"line\nbreak",false',
    )
  })

  test('CSV download starts with a UTF-8 BOM', async () => {
    const bytes = new Uint8Array(
      await toBlob('csv', toCsv(rows, fields)).arrayBuffer(),
    )
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const json = new Uint8Array(await toBlob('json', '[]').arrayBuffer())
    expect(json[0]).toBe(0x5b)
  })

  test('SQL escapes quotes and sanitises the table name', () => {
    const sql = toSql(rows, fields, 'my table; DROP')
    expect(sql).toContain('CREATE TABLE my_table__DROP (')
    expect(sql).toContain(
      "INSERT INTO my_table__DROP (id, name, note, active) VALUES (2, 'Omar', 'line\nbreak', FALSE);",
    )
    expect(sql).toContain("'it''s, ok'")
  })

  test('TypeScript output has an interface and typed array', () => {
    const ts = toTs(
      generateRows({ ...base, fields: ['id', 'isActive'] }),
      ['id', 'isActive'],
      'users',
    )
    expect(ts).toContain(
      'export interface User {\n  id: number\n  isActive: boolean\n}',
    )
    expect(ts).toContain('export const users: User[] = [')
  })

  test('identifier falls back for empty or symbol-only text', () => {
    expect(identifier('', 'users')).toBe('users')
    expect(identifier('جدول', 'users')).toBe('users')
    expect(identifier('2024', 'x')).toBe('_2024')
  })
})
