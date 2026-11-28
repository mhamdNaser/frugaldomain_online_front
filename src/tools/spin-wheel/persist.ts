import {
  clampLabel,
  MAX_ENTRIES,
  MAX_WEIGHT,
  newId,
  type Entry,
} from './engine.ts'

// Share links carry the list in the URL #fragment: fragments are never sent to the
// server (or to analytics page_location), so shared lists stay private to whoever has the link.
const KEY = 'fd:wheel'

const toBase64Url = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')

const fromBase64Url = (data: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(data.replace(/-/g, '+').replace(/_/g, '/')), (c) =>
      c.charCodeAt(0),
    ),
  )

export function encodeShare(entries: Entry[]): string {
  return toBase64Url(JSON.stringify(entries.map((e) => [e.label, e.weight])))
}

/** Untrusted input (links, storage): validate everything, never throw. */
export function decodeEntries(json: unknown): Entry[] | null {
  if (!Array.isArray(json)) return null
  const entries: Entry[] = []
  for (const item of json.slice(0, MAX_ENTRIES)) {
    if (!Array.isArray(item) || typeof item[0] !== 'string') continue
    const label = clampLabel(item[0])
    const weight = Number.isInteger(item[1])
      ? Math.min(MAX_WEIGHT, Math.max(1, item[1] as number))
      : 1
    if (label) entries.push({ id: newId(), label, weight })
  }
  return entries.length ? entries : null
}

export function decodeShare(hash: string): Entry[] | null {
  const match = /(?:^#|&)w=([A-Za-z0-9_-]{1,20000})/.exec(hash)
  if (!match) return null
  try {
    return decodeEntries(JSON.parse(fromBase64Url(match[1]!)))
  } catch {
    return null
  }
}

let initial: Entry[] | null | undefined
/** Read once per page load: a shared link wins over the list saved in this browser. */
export function initialEntries(): Entry[] | null {
  if (initial !== undefined) return initial
  initial = decodeShare(window.location.hash)
  if (!initial) {
    try {
      const saved = localStorage.getItem(KEY)
      initial = saved ? decodeEntries(JSON.parse(saved)) : null
    } catch {
      initial = null
    }
  }
  return initial
}

export function saveEntries(entries: Entry[]): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(entries.map((e) => [e.label, e.weight])),
    )
  } catch {
    // storage blocked or full: the wheel still works for this visit
  }
}

export function shareUrl(entries: Entry[]): string {
  const { origin, pathname } = window.location
  return `${origin}${pathname}#w=${encodeShare(entries)}`
}
