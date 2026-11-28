/**
 * A prompt library kept in this browser (localStorage): prompts with
 * {{ variables }}, tags, and the previous versions of each body.
 *
 * No account and no server, so the export file is the sync mechanism.
 * Everything read from storage or an imported file is untrusted: it is
 * validated and capped, never executed or rendered as HTML.
 */
import type { Locale } from '../../i18n.ts'
import { STARTERS } from './starters.ts'

export const STORAGE_KEY = 'fd:prompt-library'
export const EXPORT_FORMAT = 'frugal.prompt-library.v1'
export const MAX_PROMPTS = 500
export const MAX_BODY = 50_000
export const MAX_TITLE = 200
export const MAX_TAGS = 20
export const MAX_TAG = 40
export const MAX_VERSIONS = 10
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024

export interface Version {
  body: string
  savedAt: string
}

export interface Prompt {
  id: string
  title: string
  tags: string[]
  body: string
  versions: Version[]
  updatedAt: string
}

/** `{{ name }}`: letters, digits, `_`, `.` and `-`. */
const VARIABLE = /\{\{\s*([\w.-]+)\s*\}\}/g

export function findVariables(body: string): string[] {
  const found = new Set<string>()
  for (const match of body.matchAll(VARIABLE)) found.add(match[1]!)
  return [...found]
}

/** Replaces filled variables; unfilled ones stay as {{ name }} so they are visible. */
export function fillPrompt(
  body: string,
  values: Record<string, string>,
): string {
  return body.replace(VARIABLE, (whole, name: string) =>
    values[name] ? values[name] : whole,
  )
}

export const missingVariables = (
  body: string,
  values: Record<string, string>,
): string[] => findVariables(body).filter((name) => !values[name])

export const newId = (): string =>
  `p_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

const str = (v: unknown, max: number): string =>
  typeof v === 'string' ? v.slice(0, max) : ''

export function parseTags(input: string): string[] {
  const out: string[] = []
  for (const raw of input.split(/[,،]/)) {
    const tag = raw.trim().slice(0, MAX_TAG)
    if (tag && !out.includes(tag)) out.push(tag)
    if (out.length >= MAX_TAGS) break
  }
  return out
}

/** Turns anything (storage, an import) into a valid Prompt, or null. */
export function sanitizePrompt(raw: unknown): Prompt | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null
  const r = raw as Record<string, unknown>
  const body = str(r.body, MAX_BODY)
  const title = str(r.title, MAX_TITLE).trim()
  if (!body && !title) return null
  const tags = Array.isArray(r.tags)
    ? parseTags(r.tags.filter((t) => typeof t === 'string').join(','))
    : []
  const versions = Array.isArray(r.versions)
    ? r.versions
        .filter(
          (v): v is Record<string, unknown> =>
            typeof v === 'object' && v !== null && typeof v.body === 'string',
        )
        .slice(0, MAX_VERSIONS)
        .map((v) => ({
          body: str(v.body, MAX_BODY),
          savedAt: str(v.savedAt, 40),
        }))
    : []
  const id = str(r.id, 64)
  return {
    id: /^[\w-]+$/.test(id) ? id : newId(),
    title: title || 'Untitled',
    tags,
    body,
    versions,
    updatedAt: str(r.updatedAt, 40),
  }
}

export function sanitizeList(list: unknown): Prompt[] {
  if (!Array.isArray(list)) return []
  const out: Prompt[] = []
  const ids = new Set<string>()
  for (const raw of list) {
    const p = sanitizePrompt(raw)
    if (!p) continue
    if (ids.has(p.id)) p.id = newId()
    ids.add(p.id)
    out.push(p)
    if (out.length >= MAX_PROMPTS) break
  }
  return out
}

/** Deterministic starter set, safe to prerender. */
export const starterPrompts = (locale: Locale): Prompt[] =>
  STARTERS[locale].map((s, i) => ({
    id: `starter-${i + 1}`,
    title: s.title,
    tags: [...s.tags],
    body: s.body,
    versions: [],
    updatedAt: '',
  }))

/** null when nothing (valid) is stored. Storage may throw in private mode. */
export function loadPrompts(storage: Storage): Prompt[] | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const list = sanitizeList(JSON.parse(raw))
    return list.length ? list : null
  } catch {
    return null
  }
}

export function savePrompts(storage: Storage, prompts: Prompt[]): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(prompts))
    return true
  } catch {
    return false
  }
}

export function updatePrompt(
  prompts: Prompt[],
  id: string,
  changes: Partial<Pick<Prompt, 'title' | 'tags' | 'body'>>,
  now: string,
): Prompt[] {
  return prompts.map((p) =>
    p.id === id ? { ...p, ...changes, updatedAt: now } : p,
  )
}

/**
 * Keeps `previousBody` as a version of prompt `id` if it differs from the
 * current body. Called when an editing session ends (the body field loses
 * focus), so one edit is one version, not one per keystroke.
 */
export function commitVersion(
  prompts: Prompt[],
  id: string,
  previousBody: string,
  now: string,
): Prompt[] {
  return prompts.map((p) => {
    if (p.id !== id || p.body.trim() === previousBody.trim()) return p
    return {
      ...p,
      versions: [{ body: previousBody, savedAt: now }, ...p.versions].slice(
        0,
        MAX_VERSIONS,
      ),
    }
  })
}

/** Restores version `index`; the current body becomes a version, so restore is undoable. */
export function restoreVersion(
  prompts: Prompt[],
  id: string,
  index: number,
  now: string,
): Prompt[] {
  return prompts.map((p) => {
    const version = p.versions[index]
    if (p.id !== id || !version) return p
    const rest = p.versions.filter((_, i) => i !== index)
    return {
      ...p,
      body: version.body,
      updatedAt: now,
      versions: [{ body: p.body, savedAt: now }, ...rest].slice(
        0,
        MAX_VERSIONS,
      ),
    }
  })
}

export function createPrompt(
  prompts: Prompt[],
  fields: Pick<Prompt, 'title' | 'body'>,
  now: string,
): { prompts: Prompt[]; id: string } | null {
  if (prompts.length >= MAX_PROMPTS) return null
  const fresh: Prompt = {
    id: newId(),
    title: fields.title,
    tags: [],
    body: fields.body,
    versions: [],
    updatedAt: now,
  }
  return { prompts: [fresh, ...prompts], id: fresh.id }
}

export const deletePrompt = (prompts: Prompt[], id: string): Prompt[] =>
  prompts.filter((p) => p.id !== id)

export const exportPrompts = (prompts: Prompt[], now: string): string =>
  JSON.stringify({ format: EXPORT_FORMAT, exportedAt: now, prompts }, null, 2)

export type ImportResult =
  | { ok: true; prompts: Prompt[]; added: number; updated: number }
  | { ok: false; error: 'notJson' | 'noPrompts' | 'tooMany' }

/** Merges by title (case-insensitive): re-importing an export does not duplicate it. */
export function importPrompts(
  prompts: Prompt[],
  text: string,
  now: string,
): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return { ok: false, error: 'notJson' }
  }
  const list = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>).prompts
      : undefined
  if (!Array.isArray(list)) return { ok: false, error: 'noPrompts' }

  const result = [...prompts]
  const byTitle = new Map<string, number>()
  result.forEach((p, i) => {
    const key = p.title.trim().toLowerCase()
    if (!byTitle.has(key)) byTitle.set(key, i)
  })
  const ids = new Set(result.map((p) => p.id))
  let added = 0
  let updated = 0
  for (const incoming of sanitizeList(list)) {
    const key = incoming.title.trim().toLowerCase()
    const at = byTitle.get(key)
    const existing = at === undefined ? undefined : result[at]
    if (at !== undefined && existing) {
      const changed = existing.body.trim() !== incoming.body.trim()
      result[at] = {
        ...existing,
        body: incoming.body,
        tags: incoming.tags,
        updatedAt: now,
        versions: changed
          ? [{ body: existing.body, savedAt: now }, ...existing.versions].slice(
              0,
              MAX_VERSIONS,
            )
          : existing.versions,
      }
      updated++
    } else {
      if (result.length >= MAX_PROMPTS) return { ok: false, error: 'tooMany' }
      if (ids.has(incoming.id)) incoming.id = newId()
      ids.add(incoming.id)
      byTitle.set(key, result.length)
      result.push(incoming)
      added++
    }
  }
  if (!added && !updated) return { ok: false, error: 'noPrompts' }
  return { ok: true, prompts: result, added, updated }
}

export const allTags = (prompts: Prompt[]): string[] =>
  [...new Set(prompts.flatMap((p) => p.tags))].sort((a, b) =>
    a.localeCompare(b),
  )

export function filterPrompts(
  prompts: Prompt[],
  search: string,
  tag: string | null,
): Prompt[] {
  const needle = search.trim().toLowerCase()
  return prompts.filter((p) => {
    if (tag && !p.tags.includes(tag)) return false
    if (!needle) return true
    return (
      p.title.toLowerCase().includes(needle) ||
      p.body.toLowerCase().includes(needle) ||
      p.tags.some((t) => t.toLowerCase().includes(needle))
    )
  })
}
