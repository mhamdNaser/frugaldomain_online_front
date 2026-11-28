/**
 * Line diff with word-level detail inside changed lines.
 *
 * Myers' O((N+M)·D) algorithm on interned lines, after trimming the common
 * prefix and suffix. Both the line count and the edit distance are capped, so
 * the cost is bounded: beyond the caps the caller gets an error code instead
 * of a frozen tab.
 */

export const MAX_LINES = 20_000
export const MAX_CHARS = 2_000_000
/** Edit distance cap for lines (memory for the trace grows with D²). */
export const MAX_EDITS = 2_000
const MAX_WORD_EDITS = 200
const MAX_WORDS = 1_000
/** Upper bound on word-diff work per comparison (estimated Myers steps). */
const WORD_BUDGET = 50_000_000
/** How many added lines a removed line is tried against for pairing. */
const PAIR_LOOKAHEAD = 8

type Op = 'eq' | 'del' | 'add'
interface Edit {
  op: Op
  /** Index into a (eq, del). */
  a: number
  /** Index into b (eq, add). */
  b: number
}

/** Shortest edit script between two int sequences, or null if over `maxD`. */
export function myers(
  a: ArrayLike<number>,
  b: ArrayLike<number>,
  maxD: number,
): Edit[] | null {
  let start = 0
  let endA = a.length
  let endB = b.length
  while (start < endA && start < endB && a[start] === b[start]) start++
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--
    endB--
  }
  const N = endA - start
  const M = endB - start
  const max = N + M
  const offset = max + 1
  const v = new Int32Array(2 * max + 3)
  const trace: Int32Array[] = []
  let found = -1

  outer: for (let d = 0; d <= max; d++) {
    if (d > maxD) return null
    for (let k = -d; k <= d; k += 2) {
      let x =
        k === -d || (k !== d && v[offset + k - 1]! < v[offset + k + 1]!)
          ? v[offset + k + 1]!
          : v[offset + k - 1]! + 1
      let y = x - k
      while (x < N && y < M && a[start + x] === b[start + y]) {
        x++
        y++
      }
      v[offset + k] = x
      if (x >= N && y >= M) {
        trace.push(v.slice(offset - d, offset + d + 1))
        found = d
        break outer
      }
    }
    trace.push(v.slice(offset - d, offset + d + 1))
  }

  // Walk back through the trace, collecting edits in reverse.
  const middle: Edit[] = []
  let x = N
  let y = M
  for (let d = found; d > 0; d--) {
    const prev = trace[d - 1]!
    const get = (k: number) => prev[k + d - 1]!
    const k = x - y
    const down = k === -d || (k !== d && get(k - 1) < get(k + 1))
    const prevK = down ? k + 1 : k - 1
    const prevX = get(prevK)
    const prevY = prevX - prevK
    const xStart = down ? prevX : prevX + 1
    while (x > xStart) {
      x--
      y--
      middle.push({ op: 'eq', a: start + x, b: start + y })
    }
    if (down) middle.push({ op: 'add', a: start + prevX, b: start + prevY })
    else middle.push({ op: 'del', a: start + prevX, b: start + prevY })
    x = prevX
    y = prevY
  }
  while (x > 0) {
    x--
    y--
    middle.push({ op: 'eq', a: start + x, b: start + y })
  }

  const edits: Edit[] = []
  for (let i = 0; i < start; i++) edits.push({ op: 'eq', a: i, b: i })
  for (let i = middle.length - 1; i >= 0; i--) edits.push(middle[i]!)
  for (let i = 0; i < a.length - endA; i++)
    edits.push({ op: 'eq', a: endA + i, b: endB + i })
  return edits
}

/* ------------------------------------------------------------- lines */

export interface DiffOptions {
  ignoreCase?: boolean
  ignoreWhitespace?: boolean
  ignoreBlankLines?: boolean
}

export interface WordPart {
  type: 'eq' | 'del' | 'add'
  text: string
}

/** Line numbers are 1-based and refer to the original input. */
export type Row =
  | { type: 'equal'; left: string; right: string; l: number; r: number }
  | { type: 'removed'; text: string; l: number }
  | { type: 'added'; text: string; r: number }
  | {
      type: 'changed'
      left: string
      right: string
      l: number
      r: number
      words: WordPart[]
    }

export interface Summary {
  added: number
  removed: number
  changed: number
  unchanged: number
}

export type DiffResult =
  | {
      ok: true
      rows: Row[]
      summary: Summary
      identical: boolean
    }
  | { ok: false; error: 'tooManyLines' | 'tooManyChars' | 'tooManyEdits' }

export const splitLines = (text: string) => text.split(/\r\n|\r|\n/)

interface Line {
  text: string
  n: number
}

function normalise(line: string, o: DiffOptions) {
  let v = line
  if (o.ignoreWhitespace) v = v.trim().replace(/\s+/g, ' ')
  if (o.ignoreCase) v = v.toLowerCase()
  return v
}

function intern(lists: string[][]): Int32Array[] {
  const ids = new Map<string, number>()
  return lists.map((list) =>
    Int32Array.from(list, (s) => {
      let id = ids.get(s)
      if (id === undefined) ids.set(s, (id = ids.size))
      return id
    }),
  )
}

const toWords = (line: string) => line.split(/(\s+)/).filter((p) => p !== '')

/** Word diff of a changed pair, or null when too big or too different. */
export function diffWords(left: string, right: string): WordPart[] | null {
  const wa = toWords(left)
  const wb = toWords(right)
  if (wa.length > MAX_WORDS || wb.length > MAX_WORDS) return null
  const [ia, ib] = intern([wa, wb])
  const edits = myers(ia!, ib!, MAX_WORD_EDITS)
  if (!edits) return null
  const parts: WordPart[] = []
  let kept = 0
  let total = 0
  for (const e of edits) {
    const text = e.op === 'add' ? wb[e.b]! : wa[e.a]!
    total += text.length
    if (e.op === 'eq') kept += text.length * 2
    const last = parts[parts.length - 1]
    if (last && last.type === e.op) last.text += text
    else parts.push({ type: e.op, text })
  }
  // Neighbouring lines that share little are not a rewrite of each other.
  if (total && kept / total < 0.4) return null
  return parts
}

export function diffText(
  a: string,
  b: string,
  options: DiffOptions = {},
): DiffResult {
  if (a.length > MAX_CHARS || b.length > MAX_CHARS)
    return { ok: false, error: 'tooManyChars' }
  const rawA = splitLines(a)
  const rawB = splitLines(b)
  if (rawA.length > MAX_LINES || rawB.length > MAX_LINES)
    return { ok: false, error: 'tooManyLines' }

  const keep = (lines: string[]): Line[] =>
    lines
      .map((text, i) => ({ text, n: i + 1 }))
      .filter((l) => !options.ignoreBlankLines || l.text.trim() !== '')
  const left = keep(rawA)
  const right = keep(rawB)
  const [ia, ib] = intern([
    left.map((l) => normalise(l.text, options)),
    right.map((l) => normalise(l.text, options)),
  ])
  const edits = myers(ia!, ib!, MAX_EDITS)
  if (!edits) return { ok: false, error: 'tooManyEdits' }

  const rows: Row[] = []
  let budget = WORD_BUDGET
  let i = 0
  while (i < edits.length) {
    const e = edits[i]!
    if (e.op === 'eq') {
      const l = left[e.a]!
      const r = right[e.b]!
      rows.push({ type: 'equal', left: l.text, right: r.text, l: l.n, r: r.n })
      i++
      continue
    }
    // A block of changes: pair removed lines with the added lines after them.
    const dels: Line[] = []
    const adds: Line[] = []
    while (i < edits.length && edits[i]!.op !== 'eq') {
      const c = edits[i]!
      if (c.op === 'del') dels.push(left[c.a]!)
      else adds.push(right[c.b]!)
      i++
    }
    // Each removed line is paired with the first similar added line after the
    // previous pair (looking a few lines ahead), keeping both sides in order.
    let di = 0
    let ai = 0
    const flush = (dTo: number, aTo: number) => {
      for (; di < dTo; di++) {
        const x = dels[di]!
        rows.push({ type: 'removed', text: x.text, l: x.n })
      }
      for (; ai < aTo; ai++) {
        const x = adds[ai]!
        rows.push({ type: 'added', text: x.text, r: x.n })
      }
    }
    for (let k = 0; k < dels.length && ai < adds.length; k++) {
      const limit = Math.min(adds.length, ai + PAIR_LOOKAHEAD)
      for (let j = ai; j < limit; j++) {
        const la = dels[k]!.text.length
        const lb = adds[j]!.text.length
        const cost = (la + lb) * Math.min(MAX_WORD_EDITS, la + lb) + 1
        if (cost > budget) continue
        budget -= cost
        const words = diffWords(dels[k]!.text, adds[j]!.text)
        if (!words) continue
        flush(k, j)
        rows.push({
          type: 'changed',
          left: dels[k]!.text,
          right: adds[j]!.text,
          l: dels[k]!.n,
          r: adds[j]!.n,
          words,
        })
        di = k + 1
        ai = j + 1
        break
      }
    }
    flush(dels.length, adds.length)
  }

  const summary: Summary = { added: 0, removed: 0, changed: 0, unchanged: 0 }
  for (const row of rows) {
    if (row.type === 'added') summary.added++
    else if (row.type === 'removed') summary.removed++
    else if (row.type === 'changed') summary.changed++
    else summary.unchanged++
  }
  return {
    ok: true,
    rows,
    summary,
    identical: summary.added + summary.removed + summary.changed === 0,
  }
}

/* ----------------------------------------------------------- unified */

interface Flat {
  mark: ' ' | '-' | '+'
  text: string
  l: number | null
  r: number | null
}

/** A unified diff (git / patch format) with `context` lines around changes. */
export function toUnified(
  rows: Row[],
  { leftName = 'before', rightName = 'after', context = 3 } = {},
): string {
  const flat: Flat[] = []
  for (const row of rows) {
    if (row.type === 'equal')
      flat.push({ mark: ' ', text: row.left, l: row.l, r: row.r })
    else if (row.type === 'removed')
      flat.push({ mark: '-', text: row.text, l: row.l, r: null })
    else if (row.type === 'added')
      flat.push({ mark: '+', text: row.text, l: null, r: row.r })
    else {
      flat.push({ mark: '-', text: row.left, l: row.l, r: null })
      flat.push({ mark: '+', text: row.right, l: null, r: row.r })
    }
  }
  const changes: number[] = []
  flat.forEach((f, i) => f.mark !== ' ' && changes.push(i))
  if (!changes.length) return ''

  // Group changes whose context windows touch into hunks.
  const hunks: [number, number][] = []
  for (const c of changes) {
    const from = Math.max(0, c - context)
    const to = Math.min(flat.length - 1, c + context)
    const last = hunks[hunks.length - 1]
    if (last && from <= last[1] + 1) last[1] = to
    else hunks.push([from, to])
  }

  const out = [`--- ${leftName}`, `+++ ${rightName}`]
  let lastL = 0
  let lastR = 0
  let scanned = 0
  for (const [from, to] of hunks) {
    for (; scanned < from; scanned++) {
      const f = flat[scanned]!
      if (f.l !== null) lastL = f.l
      if (f.r !== null) lastR = f.r
    }
    const body = flat.slice(from, to + 1)
    const ls = body.filter((f) => f.l !== null)
    const rs = body.filter((f) => f.r !== null)
    const lStart = ls.length ? ls[0]!.l! : lastL
    const rStart = rs.length ? rs[0]!.r! : lastR
    out.push(`@@ -${lStart},${ls.length} +${rStart},${rs.length} @@`)
    for (const f of body) out.push(`${f.mark}${f.text}`)
  }
  return out.join('\n')
}

/* -------------------------------------------------------------- JSON */

type Json = null | boolean | number | string | Json[] | { [k: string]: Json }

function sortKeys(value: Json): Json {
  if (Array.isArray(value)) return value.map(sortKeys)
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.keys(value)
        .sort((x, y) => (x < y ? -1 : x > y ? 1 : 0))
        .map((k) => [k, sortKeys(value[k]!)]),
    )
  return value
}

/** Parses, sorts keys and pretty-prints, so key order and layout do not count. */
export function normaliseJson(text: string): string | null {
  try {
    return JSON.stringify(sortKeys(JSON.parse(text) as Json), null, 2)
  } catch {
    return null // invalid, or nested too deeply for the stack
  }
}
