// Spin wheel engine: pure functions, no DOM. Fairness is verifiable:
//   result = derive(seed, fingerprint(entries))  — deterministic,
// the seed is 32 bytes from crypto.getRandomValues, its SHA-256 is shown before the spin
// and the seed itself after, so anyone can recompute the winner.

export const MAX_ENTRIES = 100
export const MAX_LABEL = 60
export const MAX_WEIGHT = 10

export interface Entry {
  id: string
  label: string
  weight: number
}

export interface Slice {
  entry: Entry
  index: number
  /** Degrees, clockwise from the top (the pointer). */
  start: number
  end: number
}

let nextId = 0
export const newId = () =>
  `e${Date.now().toString(36)}${(nextId++).toString(36)}`

export const clampLabel = (label: string) => label.trim().slice(0, MAX_LABEL)

export function parseEntries(text: string): Entry[] {
  return text
    .split(/\r?\n/)
    .map(clampLabel)
    .filter(Boolean)
    .slice(0, MAX_ENTRIES)
    .map((label) => ({ id: newId(), label, weight: 1 }))
}

export function computeSlices(entries: Entry[]): Slice[] {
  const total = entries.reduce((sum, e) => sum + e.weight, 0)
  let angle = 0
  return entries.map((entry, index) => {
    const start = angle
    angle += (entry.weight / total) * 360
    return {
      entry,
      index,
      start,
      end: index === entries.length - 1 ? 360 : angle,
    }
  })
}

const hex = (bytes: Uint8Array) =>
  [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')

export function randomSeed(): string {
  return hex(crypto.getRandomValues(new Uint8Array(32)))
}

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(text),
  )
  return hex(new Uint8Array(digest))
}

/** Canonical, order-sensitive description of the wheel the result is bound to. */
export function entriesFingerprint(entries: Entry[]): Promise<string> {
  return sha256Hex(JSON.stringify(entries.map((e) => [e.label, e.weight])))
}

/** Unbounded stream of uint32 values: SHA-256(seed | fingerprint | counter). */
async function* uint32Stream(seed: string, fingerprint: string) {
  for (let counter = 0; ; counter++) {
    const block = await sha256Hex(`${seed}|${fingerprint}|${counter}`)
    for (let i = 0; i < 64; i += 8)
      yield Number.parseInt(block.slice(i, i + 8), 16)
  }
}

/** Uniform integer in [0, n) without modulo bias (rejection sampling). */
async function uniform(
  stream: AsyncGenerator<number>,
  n: number,
): Promise<number> {
  const limit = Math.floor(0x1_0000_0000 / n) * n
  for (;;) {
    const { value } = await stream.next()
    if ((value as number) < limit) return (value as number) % n
  }
}

export interface Pick {
  index: number
  /** Where inside the winning slice the pointer stops: 0.1–0.9 (never on a border). */
  offset: number
  fingerprint: string
}

export async function derivePick(
  seed: string,
  entries: Entry[],
): Promise<Pick> {
  const fingerprint = await entriesFingerprint(entries)
  const stream = uint32Stream(seed, fingerprint)
  // Integer weights → pick a ticket in [0, total) and find its entry.
  const total = entries.reduce((sum, e) => sum + e.weight, 0)
  let ticket = await uniform(stream, total)
  let index = 0
  while (ticket >= entries[index]!.weight) ticket -= entries[index++]!.weight
  const offset = 0.1 + (await uniform(stream, 801)) / 1000
  return { index, offset, fingerprint }
}

/**
 * Final clockwise rotation (degrees) so the top pointer rests at `offset` inside `slice`,
 * after at least `turns` full turns from `current`.
 */
export function targetRotation(
  current: number,
  slice: Slice,
  offset: number,
  turns: number,
) {
  const pointAt = slice.start + (slice.end - slice.start) * offset
  const finalMod = (360 - pointAt) % 360
  const base = current + turns * 360
  const delta = (((finalMod - base) % 360) + 360) % 360
  return base + delta
}
