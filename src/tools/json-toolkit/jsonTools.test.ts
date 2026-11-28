import { describe, expect, test } from 'vitest'
import {
  diffJson,
  escapeForString,
  formatJson,
  jsonStats,
  parseJson,
  sortKeys,
  toCsv,
  toTypeScript,
  toYaml,
  type Json,
} from './jsonTools.ts'

const err = (text: string) => {
  const r = parseJson(text)
  if (r.ok) throw new Error('expected an error')
  return r.error
}

describe('parseJson', () => {
  test('valid input', () => {
    const r = parseJson('{"a":[1,2,{"b":null}]}')
    expect(r.ok && r.value).toEqual({ a: [1, 2, { b: null }] })
    expect(r.ok && r.depth).toBe(4)
  })
  test('empty input', () => expect(err('  ').code).toBe('empty'))
  test('trailing comma with line and column', () => {
    const e = err('{\n  "a": 1,\n}')
    expect(e.code).toBe('trailingComma')
    expect([e.line, e.column]).toEqual([3, 1])
    expect(e.excerpt).toBe('}')
    expect(e.caret).toBe(1)
  })
  test('single quotes', () => {
    const e = err("{'a': 1}")
    expect(e.code).toBe('singleQuote')
    expect([e.line, e.column]).toEqual([1, 2])
  })
  test('missing comma', () => {
    const e = err('[1 2]')
    expect(e.code).toBe('expectedCommaOrEnd')
    expect(e.column).toBe(4)
  })
  test('unclosed and raw newline in string', () => {
    expect(err('{"a": [1, 2').code).toBe('unexpectedEnd')
    expect(err('"a\nb"').code).toBe('controlChar')
    expect(err('"\\x"').code).toBe('badEscape')
    expect(err('{"a" 1}').code).toBe('expectedColon')
    expect(err('{} x').code).toBe('extraContent')
  })
  test('long lines are cut around the column', () => {
    const text = `[${'1,'.repeat(500)}x]`
    const e = err(text)
    expect(e.column).toBe(1002)
    expect(e.excerpt!.length).toBeLessThanOrEqual(120)
    expect(e.excerpt![e.caret! - 1]).toBe('x')
  })
  test('refuses nesting deeper than 1000', () => {
    const deep = '['.repeat(1500) + ']'.repeat(1500)
    expect(err(deep).code).toBe('tooDeep')
  })
})

test('format, sort, stats, escape', () => {
  const v = { b: 1, a: { d: [true, 'x'], c: null } } as Json
  expect(formatJson(v, 0)).toBe('{"b":1,"a":{"d":[true,"x"],"c":null}}')
  expect(formatJson(v, '\t')).toContain('\n\t"b": 1')
  expect(JSON.stringify(sortKeys(v))).toBe(
    '{"a":{"c":null,"d":[true,"x"]},"b":1}',
  )
  expect(jsonStats(v)).toMatchObject({
    nodes: 7,
    objects: 2,
    arrays: 1,
    keys: 4,
    depth: 4,
    booleans: 1,
    nulls: 1,
  })
  expect(escapeForString('{"a":"x"}')).toBe('{\\"a\\":\\"x\\"}')
})

test('TypeScript merges array items into one interface', () => {
  const ts = toTypeScript(
    {
      users: [
        { id: 1, name: 'a' },
        { id: 2, tags: ['x'] },
      ],
      'bad-key': 1,
    },
    'Root',
  )
  expect(ts).toContain('export interface User {')
  expect(ts).toContain('  name?: string;')
  expect(ts).toContain('  tags?: string[];')
  expect(ts).toContain('  users: User[];')
  expect(ts).toContain('  "bad-key": number;')
  expect(toTypeScript([1, 'a'], 'Data')).toBe(
    'export type DataList = (number | string)[];',
  )
})

test('CSV flattens and quotes; no prototype pollution', () => {
  const csv = toCsv([
    { id: 1, user: { name: 'Reem, A' }, tags: ['a'] },
    { id: 2, note: 'say "hi"', __proto__: 'x' } as unknown as Json,
  ])
  expect(csv.split('\n')).toEqual([
    'id,user.name,tags,note',
    '1,"Reem, A","[""a""]",',
    '2,,,"say ""hi"""',
  ])
  expect(toCsv([{ a: 'x;y' }], ';')).toBe('a\n"x;y"')
  const polluted = JSON.parse('[{"__proto__":{"x":1}}]') as Json
  expect(toCsv(polluted)).toBe('__proto__.x\n1')
  expect(({} as Record<string, unknown>).x).toBeUndefined()
})

test('YAML quotes ambiguous scalars and keys', () => {
  const yaml = toYaml({
    a: 'yes',
    b: '12',
    c: 'plain text',
    'k: v': true,
    list: [1, { x: null }, []],
    empty: {},
    multi: 'line1\nline2',
  })
  expect(yaml).toBe(
    [
      'a: "yes"',
      'b: "12"',
      'c: plain text',
      '"k: v": true',
      'list:',
      '  - 1',
      '  -',
      '    x: null',
      '  - []',
      'empty: {}',
      'multi: |-',
      '  line1',
      '  line2',
    ].join('\n'),
  )
})

test('diffJson compares by path and ignores key order', () => {
  const a = JSON.parse('{"a":1,"b":{"c":[1,2]},"constructor":1}') as Json
  const b = JSON.parse('{"b":{"c":[1,3,4]},"a":1,"new key":true}') as Json
  expect(diffJson(a, b)).toEqual([
    { type: 'changed', path: 'b.c[1]', from: 2, to: 3 },
    { type: 'added', path: 'b.c[2]', to: 4 },
    { type: 'removed', path: 'constructor', from: 1 },
    { type: 'added', path: '["new key"]', to: true },
  ])
  expect(diffJson({ x: 1 }, { x: 1 })).toEqual([])
})
