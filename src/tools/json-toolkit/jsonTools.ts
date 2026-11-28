/**
 * JSON work that otherwise takes five tabs: validate with a precise error
 * position, format, sort, compare by path, and convert to TypeScript, CSV or
 * YAML. Everything is pure and synchronous; nothing leaves the browser.
 */

export type Json =
  null | boolean | number | string | Json[] | { [key: string]: Json }

type JsonObject = { [key: string]: Json }

/** Nesting deeper than this is refused (the converters recurse). */
export const MAX_DEPTH = 1000

export type ParseErrorCode =
  | 'empty'
  | 'unexpectedEnd'
  | 'unexpectedChar'
  | 'trailingComma'
  | 'singleQuote'
  | 'badEscape'
  | 'controlChar'
  | 'expectedKey'
  | 'expectedColon'
  | 'expectedCommaOrEnd'
  | 'extraContent'
  | 'tooDeep'
  | 'invalid'

export interface ParseError {
  code: ParseErrorCode
  /** 1-based; null when the position is unknown. */
  line: number | null
  column: number | null
  /** The offending line (trimmed around the column when long). */
  excerpt: string | null
  /** 1-based caret column inside `excerpt`. */
  caret: number | null
}

export type ParseResult =
  { ok: true; value: Json; depth: number } | { ok: false; error: ParseError }

class Stop {
  index: number
  code: ParseErrorCode
  constructor(index: number, code: ParseErrorCode) {
    this.index = index
    this.code = code
  }
}

/**
 * A strict JSON scanner that stops where the grammar breaks. It only runs
 * after JSON.parse has failed, to say where and why in words the page can
 * translate (browsers word, and sometimes omit, the position differently).
 */
export function locateError(
  text: string,
): { index: number; code: ParseErrorCode } | null {
  let at = 0
  const ws = () => {
    while (at < text.length) {
      const c = text[at]
      if (c === ' ' || c === '\t' || c === '\n' || c === '\r') at++
      else break
    }
  }
  const stop = (index: number, code: ParseErrorCode): never => {
    throw new Stop(index, code)
  }
  const unexpected = (index: number): never => {
    if (index >= text.length) stop(index, 'unexpectedEnd')
    if (text[index] === "'") stop(index, 'singleQuote')
    return stop(index, 'unexpectedChar')
  }
  const literal = (word: string) => {
    if (text.startsWith(word, at)) at += word.length
    else unexpected(at)
  }
  const string = () => {
    if (text[at] !== '"') unexpected(at)
    at++
    while (at < text.length) {
      const c = text[at]!
      if (c === '"') {
        at++
        return
      }
      if (c === '\\') {
        const next = text[at + 1]
        if (next === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(at + 2, at + 6)))
            stop(at, 'badEscape')
          at += 6
          continue
        }
        if (next === undefined || !'"\\/bfnrt'.includes(next))
          stop(at, 'badEscape')
        at += 2
        continue
      }
      if (c < ' ') stop(at, 'controlChar')
      at++
    }
    stop(at, 'unexpectedEnd')
  }
  const number = () => {
    const match = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(
      text.slice(at, at + 400),
    )
    if (!match) return unexpected(at)
    at += match[0].length
  }
  const value = (depth: number): void => {
    if (depth > MAX_DEPTH) stop(at, 'tooDeep')
    ws()
    const c = text[at]
    if (c === '{') return object(depth)
    if (c === '[') return array(depth)
    if (c === '"') return string()
    if (c === 't') return literal('true')
    if (c === 'f') return literal('false')
    if (c === 'n') return literal('null')
    if (c === '-' || (c !== undefined && c >= '0' && c <= '9')) return number()
    unexpected(at)
  }
  const object = (depth: number) => {
    at++
    ws()
    if (text[at] === '}') {
      at++
      return
    }
    for (;;) {
      ws()
      if (text[at] === '}') stop(at, 'trailingComma')
      if (text[at] !== '"') {
        if (at >= text.length) stop(at, 'unexpectedEnd')
        stop(at, text[at] === "'" ? 'singleQuote' : 'expectedKey')
      }
      string()
      ws()
      if (text[at] !== ':') {
        if (at >= text.length) stop(at, 'unexpectedEnd')
        stop(at, 'expectedColon')
      }
      at++
      value(depth + 1)
      ws()
      if (text[at] === ',') {
        at++
        continue
      }
      if (text[at] === '}') {
        at++
        return
      }
      if (at >= text.length) stop(at, 'unexpectedEnd')
      stop(at, 'expectedCommaOrEnd')
    }
  }
  const array = (depth: number) => {
    at++
    ws()
    if (text[at] === ']') {
      at++
      return
    }
    for (;;) {
      ws()
      if (text[at] === ']') stop(at, 'trailingComma')
      value(depth + 1)
      ws()
      if (text[at] === ',') {
        at++
        continue
      }
      if (text[at] === ']') {
        at++
        return
      }
      if (at >= text.length) stop(at, 'unexpectedEnd')
      stop(at, 'expectedCommaOrEnd')
    }
  }

  try {
    value(0)
    ws()
    return at < text.length ? { index: at, code: 'extraContent' } : null
  } catch (error) {
    if (error instanceof Stop) return { index: error.index, code: error.code }
    return null // e.g. a stack overflow: the position is unknown
  }
}

const EXCERPT = 120

function errorAt(
  text: string,
  index: number | null,
  code: ParseErrorCode,
): ParseError {
  if (index === null) {
    return { code, line: null, column: null, excerpt: null, caret: null }
  }
  const lineStart = text.lastIndexOf('\n', index - 1) + 1
  let lineEnd = text.indexOf('\n', index)
  if (lineEnd === -1) lineEnd = text.length
  let line = 1
  for (let i = 0; i < lineStart; i++) if (text.charCodeAt(i) === 10) line++
  const column = index - lineStart + 1
  // Long (e.g. minified) lines are cut to a window around the column.
  const from = Math.max(lineStart, index - EXCERPT / 2)
  const to = Math.min(lineEnd, from + EXCERPT)
  const excerpt = text.slice(from, to).replace(/\r$/, '').replace(/\t/g, ' ')
  return { code, line, column, excerpt, caret: index - from + 1 }
}

/** Depth of a parsed value, iteratively (no recursion on hostile input). */
export function depthOf(value: Json): number {
  let max = 0
  const stack: [Json, number][] = [[value, 1]]
  while (stack.length) {
    const [node, depth] = stack.pop()!
    if (depth > max) max = depth
    if (depth > MAX_DEPTH) return depth
    if (Array.isArray(node)) for (const v of node) stack.push([v, depth + 1])
    else if (node !== null && typeof node === 'object')
      for (const v of Object.values(node)) stack.push([v, depth + 1])
  }
  return max
}

/** JSON.parse with a usable, translatable error and position. */
export function parseJson(text: string): ParseResult {
  if (!text.trim()) {
    return {
      ok: false,
      error: {
        code: 'empty',
        line: null,
        column: null,
        excerpt: null,
        caret: null,
      },
    }
  }
  let value: Json
  try {
    value = JSON.parse(text) as Json
  } catch (error) {
    const found = locateError(text)
    if (found)
      return { ok: false, error: errorAt(text, found.index, found.code) }
    // Fall back to the position the engine reports, if any.
    const message = error instanceof Error ? error.message : ''
    const pos = /position (\d+)/i.exec(message)
    return {
      ok: false,
      error: errorAt(text, pos ? Number(pos[1]) : null, 'invalid'),
    }
  }
  const depth = depthOf(value)
  if (depth > MAX_DEPTH) {
    return {
      ok: false,
      error: {
        code: 'tooDeep',
        line: null,
        column: null,
        excerpt: null,
        caret: null,
      },
    }
  }
  return { ok: true, value, depth }
}

export const formatJson = (value: Json, indent: number | '\t' = 2) =>
  JSON.stringify(value, null, indent === 0 ? undefined : indent)

export const minifyJson = (value: Json) => JSON.stringify(value)

const isObject = (v: Json | undefined): v is JsonObject =>
  v !== null && typeof v === 'object' && !Array.isArray(v)

const hasOwn = (o: object, key: string) =>
  Object.prototype.hasOwnProperty.call(o, key)

/** Sorted keys make two payloads comparable by eye, and diffs smaller. */
export function sortKeys(value: Json): Json {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (isObject(value)) {
    return Object.fromEntries(
      Object.keys(value)
        .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
        .map((key) => [key, sortKeys(value[key]!)]),
    )
  }
  return value
}

/* ---------------------------------------------------------------- stats */

export interface JsonStats {
  nodes: number
  objects: number
  arrays: number
  strings: number
  numbers: number
  booleans: number
  nulls: number
  keys: number
  depth: number
}

export function jsonStats(value: Json): JsonStats {
  const s = {
    nodes: 0,
    objects: 0,
    arrays: 0,
    strings: 0,
    numbers: 0,
    booleans: 0,
    nulls: 0,
    depth: 0,
  }
  const keys = new Set<string>()
  const stack: [Json, number][] = [[value, 1]]
  while (stack.length) {
    const [node, depth] = stack.pop()!
    s.nodes++
    if (depth > s.depth) s.depth = depth
    if (Array.isArray(node)) {
      s.arrays++
      for (const v of node) stack.push([v, depth + 1])
    } else if (node === null) s.nulls++
    else if (typeof node === 'object') {
      s.objects++
      for (const [k, v] of Object.entries(node)) {
        keys.add(k)
        stack.push([v, depth + 1])
      }
    } else if (typeof node === 'string') s.strings++
    else if (typeof node === 'number') s.numbers++
    else s.booleans++
  }
  return { ...s, keys: keys.size }
}

/* ----------------------------------------------------------- TypeScript */

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/

const pascal = (value: string) => {
  const cleaned = value
    .replace(/[^A-Za-z0-9]+(.)?/g, (_, next: string | undefined) =>
      next ? next.toUpperCase() : '',
    )
    .replace(/^[0-9]+/, '')
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1) || 'Item'
}

/** "users" describes a list; its element is a "User". */
const singular = (name: string) => {
  if (/ies$/i.test(name)) return name.replace(/ies$/i, 'y')
  if (/(s|x|z|ch|sh)es$/i.test(name)) return name.replace(/es$/i, '')
  if (/s$/i.test(name) && !/ss$/i.test(name)) return name.replace(/s$/i, '')
  return name
}

/**
 * Turns a sample payload into interfaces. Objects inside one array are
 * merged: a key missing from some items becomes optional, and a key whose
 * type varies becomes a union.
 */
export function toTypeScript(value: Json, rootName = 'Root'): string {
  const interfaces: string[] = []
  const taken = new Set<string>()

  const uniqueName = (base: string) => {
    const stem = pascal(base)
    let name = stem
    let suffix = 2
    while (taken.has(name)) name = `${stem}${suffix++}`
    taken.add(name)
    return name
  }

  const describe = (node: Json, hint: string): string => {
    if (node === null) return 'null'
    if (Array.isArray(node)) return describeArray(node, hint)
    if (typeof node === 'object') return describeObject([node], hint)
    if (typeof node === 'number') return 'number'
    if (typeof node === 'boolean') return 'boolean'
    return 'string'
  }

  const describeArray = (items: Json[], hint: string): string => {
    if (!items.length) return 'unknown[]'
    const objects = items.filter(isObject)
    if (objects.length === items.length)
      return `${describeObject(objects, singular(hint))}[]`
    const types = [...new Set(items.map((i) => describe(i, singular(hint))))]
    return types.length === 1 ? `${types[0]}[]` : `(${types.join(' | ')})[]`
  }

  const describeObject = (samples: JsonObject[], hint: string): string => {
    const name = uniqueName(hint)
    const keys = [...new Set(samples.flatMap((s) => Object.keys(s)))]
    const lines = keys.map((key) => {
      const present = samples.filter((s) => hasOwn(s, key))
      const optional = present.length < samples.length
      const values = present.map((s) => s[key]!)
      const objects = values.filter(isObject)
      let type: string
      if (values.length && objects.length === values.length) {
        type = describeObject(objects, key)
      } else if (values.length && values.every(Array.isArray)) {
        type = describeArray((values as Json[][]).flat(), key)
      } else {
        const types = [...new Set(values.map((v) => describe(v, key)))]
        type = types.length ? types.join(' | ') : 'unknown'
      }
      const safeKey = IDENTIFIER.test(key) ? key : JSON.stringify(key)
      return `  ${safeKey}${optional ? '?' : ''}: ${type};`
    })
    interfaces.push(`export interface ${name} {\n${lines.join('\n')}\n}`)
    return name
  }

  const root = describe(value, rootName || 'Root')
  if (!isObject(value)) {
    const base = rootName || 'Root'
    const alias = `export type ${uniqueName(Array.isArray(value) ? `${base}List` : base)} = ${root};`
    return [alias, ...interfaces.reverse()].join('\n\n')
  }
  return interfaces.reverse().join('\n\n')
}

/* ------------------------------------------------------------------ CSV */

function flatten(node: Json, prefix: string, out: Map<string, Json>) {
  if (isObject(node) && (Object.keys(node).length || !prefix)) {
    for (const [key, value] of Object.entries(node))
      flatten(value, prefix ? `${prefix}.${key}` : key, out)
  } else if (Array.isArray(node) || isObject(node)) {
    // A nested array (or empty object) becomes one cell of JSON.
    out.set(prefix, JSON.stringify(node))
  } else {
    out.set(prefix, node)
  }
  return out
}

const csvCell = (value: Json | undefined, delimiter: string) => {
  if (value === null || value === undefined) return ''
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value)
  return text.includes(delimiter) || /["\n\r]/.test(text)
    ? `"${text.replace(/"/g, '""')}"`
    : text
}

/** Arrays of objects become rows; nested objects become dotted columns. */
export function toCsv(value: Json, delimiter = ','): string {
  const rows = Array.isArray(value) ? value : [value]
  if (!rows.length) return ''
  const flat = rows.map((row) =>
    isObject(row) ? flatten(row, '', new Map()) : new Map([['value', row]]),
  )
  const headers = [...new Set(flat.flatMap((row) => [...row.keys()]))]
  const lines = [headers.map((h) => csvCell(h, delimiter)).join(delimiter)]
  for (const row of flat)
    lines.push(
      headers.map((h) => csvCell(row.get(h), delimiter)).join(delimiter),
    )
  return lines.join('\n')
}

/* ----------------------------------------------------------------- YAML */

// Anything YAML would read as another type, or as structure, is quoted.
const NEEDS_QUOTES =
  /^(\s|$)|\s$|[:#{}[\],&*?|<>=!%@`"'\\]|^(-|\.|\d|\+|true$|false$|null$|yes$|no$|on$|off$|y$|n$|~)/i

const yamlKey = (key: string) =>
  NEEDS_QUOTES.test(key) ? JSON.stringify(key) : key

function yamlScalar(value: Json, pad: string): string {
  if (value === null) return 'null'
  if (typeof value === 'number' || typeof value === 'boolean')
    return String(value)
  const text = String(value)
  // Block scalars only when they round-trip exactly; otherwise quote.
  if (
    text.includes('\n') &&
    !text.endsWith('\n') &&
    !/[\r\t]/.test(text) &&
    !/^\s/.test(text)
  ) {
    return `|-\n${text
      .split('\n')
      .map((line) => (line ? `${pad}  ${line}` : ''))
      .join('\n')}`
  }
  return NEEDS_QUOTES.test(text) || /[\n\r\t]/.test(text)
    ? JSON.stringify(text)
    : text
}

const isEmptyContainer = (v: Json) =>
  Array.isArray(v) ? v.length === 0 : isObject(v) && !Object.keys(v).length

export function toYaml(value: Json, indent = 0): string {
  const pad = '  '.repeat(indent)
  if (Array.isArray(value)) {
    if (!value.length) return `${pad}[]`
    return value
      .map((item) =>
        item !== null && typeof item === 'object' && !isEmptyContainer(item)
          ? `${pad}-\n${toYaml(item, indent + 1)}`
          : `${pad}- ${isEmptyContainer(item) ? (Array.isArray(item) ? '[]' : '{}') : yamlScalar(item, pad)}`,
      )
      .join('\n')
  }
  if (isObject(value)) {
    const entries = Object.entries(value)
    if (!entries.length) return `${pad}{}`
    return entries
      .map(([key, item]) => {
        const k = yamlKey(key)
        if (item !== null && typeof item === 'object') {
          if (isEmptyContainer(item))
            return `${pad}${k}: ${Array.isArray(item) ? '[]' : '{}'}`
          return `${pad}${k}:\n${toYaml(item, indent + 1)}`
        }
        return `${pad}${k}: ${yamlScalar(item, pad)}`
      })
      .join('\n')
  }
  return `${pad}${yamlScalar(value, pad)}`
}

/* -------------------------------------------------------- compare (path) */

export type JsonChange =
  | { type: 'added'; path: string; to: Json }
  | { type: 'removed'; path: string; from: Json }
  | { type: 'changed'; path: string; from: Json; to: Json }

const kindOf = (v: Json) =>
  v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v

const childPath = (path: string, key: string) =>
  IDENTIFIER.test(key)
    ? path
      ? `${path}.${key}`
      : key
    : `${path}[${JSON.stringify(key)}]`

/** Structural comparison by path: reordered keys are not a change. */
export function diffJson(left: Json, right: Json): JsonChange[] {
  const changes: JsonChange[] = []
  const walk = (a: Json, b: Json, path: string) => {
    const ka = kindOf(a)
    if (ka !== kindOf(b)) {
      changes.push({ type: 'changed', path, from: a, to: b })
      return
    }
    if (isObject(a) && isObject(b)) {
      const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]
      for (const key of keys) {
        const next = childPath(path, key)
        if (!hasOwn(a, key))
          changes.push({ type: 'added', path: next, to: b[key]! })
        else if (!hasOwn(b, key))
          changes.push({ type: 'removed', path: next, from: a[key]! })
        else walk(a[key]!, b[key]!, next)
      }
      return
    }
    if (Array.isArray(a) && Array.isArray(b)) {
      const length = Math.max(a.length, b.length)
      for (let i = 0; i < length; i++) {
        const next = `${path}[${i}]`
        if (i >= a.length)
          changes.push({ type: 'added', path: next, to: b[i]! })
        else if (i >= b.length)
          changes.push({ type: 'removed', path: next, from: a[i]! })
        else walk(a[i]!, b[i]!, next)
      }
      return
    }
    if (a !== b) changes.push({ type: 'changed', path, from: a, to: b })
  }
  walk(left, right, '')
  return changes
}

export function changeLine(change: JsonChange, root: string): string {
  const path = change.path || root
  if (change.type === 'added') return `+ ${path}: ${JSON.stringify(change.to)}`
  if (change.type === 'removed')
    return `- ${path}: ${JSON.stringify(change.from)}`
  return `~ ${path}: ${JSON.stringify(change.from)} → ${JSON.stringify(change.to)}`
}

/** For pasting a payload into a string literal in code. */
export const escapeForString = (text: string) =>
  JSON.stringify(text).slice(1, -1)
