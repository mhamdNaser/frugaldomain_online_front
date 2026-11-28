/**
 * A validator for fine-tuning data (JSONL: one JSON object per line).
 *
 * Errors are what makes a provider reject the upload: a line that is not
 * JSON or not an object, an empty messages array, a missing or unknown role,
 * empty content, no assistant turn. Warnings are what providers disagree on
 * (tool/developer roles, repeated roles, not ending on an assistant turn,
 * legacy prompt/completion, very short or duplicated examples).
 *
 * Issues are returned as codes with parameters so the page can word them in
 * either language.
 */
import { estimateTokens } from './tokens.ts'

export type LineFormat =
  'chat' | 'prompt-completion' | 'conversations' | 'text' | 'unknown'

export type IssueCode =
  | 'invalidJson'
  | 'notObject'
  | 'messagesEmpty'
  | 'messageNotObject'
  | 'noRole'
  | 'unknownRole'
  | 'limitedRole'
  | 'noContent'
  | 'emptyContent'
  | 'nonTextContent'
  | 'repeatedRole'
  | 'noAssistant'
  | 'badFirstRole'
  | 'notEndAssistant'
  | 'promptEmpty'
  | 'completionEmpty'
  | 'legacyFormat'
  | 'unknownFormat'
  | 'overLimit'
  | 'nearLimit'
  | 'veryShort'
  | 'duplicate'

export interface Issue {
  code: IssueCode
  params?: Record<string, string | number>
}

export interface LineReport {
  /** 1-based line number in the original file (blank lines keep counting). */
  number: number
  raw: string
  errors: Issue[]
  warnings: Issue[]
  format: LineFormat
  tokens: number
  duplicateOf: number | null
  /** The parsed object, or null when the line did not parse to an object. */
  value: Record<string, unknown> | null
}

export interface Summary {
  examples: number
  valid: number
  invalid: number
  warnings: number
  duplicates: number
  totalTokens: number
  median: number
  shortest: number
  longest: number
  formats: Partial<Record<LineFormat, number>>
  dominantFormat: LineFormat
  roles: Record<string, number>
}

export interface Report {
  lines: LineReport[]
  summary: Summary
}

export const DEFAULT_CONTEXT_LIMIT = 128000

const ROLES = new Set([
  'system',
  'user',
  'assistant',
  'tool',
  'function',
  'developer',
])
const TRAINABLE_ROLES = new Set(['system', 'user', 'assistant'])

type Obj = Record<string, unknown>
const isObject = (v: unknown): v is Obj =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function detectFormat(value: Obj): LineFormat {
  if (Array.isArray(value.messages)) return 'chat'
  if (typeof value.prompt === 'string' && typeof value.completion === 'string')
    return 'prompt-completion'
  if (Array.isArray(value.conversations)) return 'conversations'
  if (typeof value.text === 'string') return 'text'
  return 'unknown'
}

const asText = (v: unknown): string =>
  typeof v === 'string' ? v : JSON.stringify(v ?? '')

/** The text a line contributes to training, whatever shape it is in. */
function textOf(value: Obj, format: LineFormat): string {
  if (format === 'chat') {
    const parts = (value.messages as unknown[]).map((m) =>
      asText(isObject(m) ? m.content : ''),
    )
    if (typeof value.system === 'string') parts.push(value.system)
    return parts.join('\n')
  }
  if (format === 'prompt-completion')
    return `${value.prompt as string}\n${value.completion as string}`
  if (format === 'conversations')
    return (value.conversations as unknown[])
      .map((turn) =>
        isObject(turn) && typeof turn.value === 'string'
          ? turn.value
          : asText(turn),
      )
      .join('\n')
  if (format === 'text') return value.text as string
  return JSON.stringify(value)
}

/** FNV-1a hash, for spotting the same example pasted twice. */
function fingerprint(text: string): string {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `${(hash >>> 0).toString(36)}:${text.length}`
}

function checkChat(
  messages: unknown[],
  errors: Issue[],
  warnings: Issue[],
  roles: Record<string, number>,
) {
  if (!messages.length) {
    errors.push({ code: 'messagesEmpty' })
    return
  }
  let previousRole: string | null = null
  let assistantTurns = 0

  messages.forEach((message, index) => {
    const position = index + 1
    if (!isObject(message)) {
      errors.push({ code: 'messageNotObject', params: { position } })
      return
    }
    const role = typeof message.role === 'string' ? message.role : ''
    if (!role) errors.push({ code: 'noRole', params: { position } })
    else {
      roles[role] = (roles[role] ?? 0) + 1
      if (!ROLES.has(role))
        errors.push({ code: 'unknownRole', params: { position, role } })
      else if (!TRAINABLE_ROLES.has(role))
        warnings.push({ code: 'limitedRole', params: { position, role } })
    }

    const content = message.content
    if (content === undefined || content === null)
      errors.push({ code: 'noContent', params: { position } })
    else if (typeof content === 'string' && !content.trim())
      errors.push({ code: 'emptyContent', params: { position } })
    else if (typeof content !== 'string' && !Array.isArray(content))
      warnings.push({ code: 'nonTextContent', params: { position } })

    if (role === 'assistant') assistantTurns++
    if (role && role === previousRole && role !== 'system')
      warnings.push({ code: 'repeatedRole', params: { position, role } })
    previousRole = role || null
  })

  if (!assistantTurns) errors.push({ code: 'noAssistant' })

  const first = messages[0]
  const firstRole =
    isObject(first) && typeof first.role === 'string' ? first.role : ''
  if (firstRole && firstRole !== 'system' && firstRole !== 'user')
    warnings.push({ code: 'badFirstRole', params: { role: firstRole } })
  const last = messages[messages.length - 1]
  if (!isObject(last) || last.role !== 'assistant')
    warnings.push({ code: 'notEndAssistant' })
}

/** Strip the engine-specific tail ("in JSON at position 12 (line 1 …)"). */
const cleanJsonError = (message: string) =>
  message.replace(/\s*in JSON.*$/i, '').slice(0, 200)

/**
 * Walks the file and reports per line. Blank lines are skipped but still
 * counted, so numbers match the provider's error messages.
 */
export function inspectJsonl(
  text: string,
  contextLimit: number = DEFAULT_CONTEXT_LIMIT,
): Report {
  const limit =
    Number.isFinite(contextLimit) && contextLimit >= 1
      ? contextLimit
      : DEFAULT_CONTEXT_LIMIT
  const seen = new Map<string, number>()
  const lines: LineReport[] = []
  const formats: Partial<Record<LineFormat, number>> = {}
  const roles: Record<string, number> = {}
  let totalTokens = 0
  let valid = 0

  text.split('\n').forEach((raw, index) => {
    if (!raw.trim()) return
    const entry: LineReport = {
      number: index + 1,
      raw,
      errors: [],
      warnings: [],
      format: 'unknown',
      tokens: 0,
      duplicateOf: null,
      value: null,
    }
    lines.push(entry)

    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch (error) {
      entry.errors.push({
        code: 'invalidJson',
        params: { message: cleanJsonError(String((error as Error).message)) },
      })
      return
    }
    if (!isObject(parsed)) {
      entry.errors.push({ code: 'notObject' })
      return
    }

    entry.value = parsed
    entry.format = detectFormat(parsed)
    formats[entry.format] = (formats[entry.format] ?? 0) + 1

    if (entry.format === 'chat')
      checkChat(
        parsed.messages as unknown[],
        entry.errors,
        entry.warnings,
        roles,
      )
    else if (entry.format === 'prompt-completion') {
      if (!(parsed.prompt as string).trim())
        entry.errors.push({ code: 'promptEmpty' })
      if (!(parsed.completion as string).trim())
        entry.errors.push({ code: 'completionEmpty' })
      entry.warnings.push({ code: 'legacyFormat' })
    } else if (entry.format === 'unknown')
      entry.errors.push({ code: 'unknownFormat' })

    const body = textOf(parsed, entry.format)
    entry.tokens = estimateTokens(body)
    totalTokens += entry.tokens

    if (entry.tokens > limit)
      entry.errors.push({ code: 'overLimit', params: { tokens: entry.tokens } })
    else if (entry.tokens > limit * 0.75)
      entry.warnings.push({ code: 'nearLimit' })
    if (entry.tokens < 12 && !entry.errors.length)
      entry.warnings.push({ code: 'veryShort' })

    const key = fingerprint(body.replace(/\s+/g, ' ').trim())
    const original = seen.get(key)
    if (original !== undefined) {
      entry.duplicateOf = original
      entry.warnings.push({ code: 'duplicate', params: { line: original } })
    } else seen.set(key, entry.number)

    if (!entry.errors.length) valid++
  })

  const counts = lines
    .filter((l) => l.tokens)
    .map((l) => l.tokens)
    .sort((a, b) => a - b)
  const dominant = (Object.entries(formats) as [LineFormat, number][]).sort(
    (a, b) => b[1] - a[1],
  )[0]

  return {
    lines,
    summary: {
      examples: lines.length,
      valid,
      invalid: lines.length - valid,
      warnings: lines.filter((l) => l.warnings.length).length,
      duplicates: lines.filter((l) => l.duplicateOf !== null).length,
      totalTokens,
      median: counts.length ? counts[Math.floor(counts.length / 2)]! : 0,
      shortest: counts[0] ?? 0,
      longest: counts[counts.length - 1] ?? 0,
      formats,
      dominantFormat: dominant?.[0] ?? 'unknown',
      roles,
    },
  }
}

export interface CleanOptions {
  dropInvalid: boolean
  dropDuplicates: boolean
}

/**
 * The file again, minus what was chosen to drop. Parsed lines are
 * re-serialised compactly (one object per line); the result ends with a
 * newline when it is not empty.
 */
export function cleanJsonl(
  lines: LineReport[],
  { dropInvalid, dropDuplicates }: CleanOptions,
): string {
  const kept = lines
    .filter((l) => !(dropInvalid && l.errors.length))
    .filter((l) => !(dropDuplicates && l.duplicateOf !== null))
    .map((l) => (l.value ? JSON.stringify(l.value) : l.raw.replace(/\r$/, '')))
  return kept.length ? `${kept.join('\n')}\n` : ''
}

/** Sample data: two good examples, a duplicate, a broken turn order and a broken line. */
export const JSONL_SAMPLE = [
  JSON.stringify({
    messages: [
      {
        role: 'system',
        content: "You answer support questions in the customer's language.",
      },
      { role: 'user', content: 'متى يصل طلبي رقم 4821؟' },
      {
        role: 'assistant',
        content: 'طلبك 4821 خرج من المستودع اليوم ويصل خلال ثلاثة أيام عمل.',
      },
    ],
  }),
  JSON.stringify({
    messages: [
      {
        role: 'system',
        content: "You answer support questions in the customer's language.",
      },
      {
        role: 'user',
        content: 'Can I change the delivery address after ordering?',
      },
      {
        role: 'assistant',
        content:
          'Yes - until the order leaves the warehouse. Open the order and choose Edit address.',
      },
    ],
  }),
  JSON.stringify({
    messages: [
      {
        role: 'system',
        content: "You answer support questions in the customer's language.",
      },
      { role: 'user', content: 'متى يصل طلبي رقم 4821؟' },
      {
        role: 'assistant',
        content: 'طلبك 4821 خرج من المستودع اليوم ويصل خلال ثلاثة أيام عمل.',
      },
    ],
  }),
  JSON.stringify({
    messages: [
      { role: 'user', content: 'Refund policy?' },
      { role: 'user', content: 'Anyone there?' },
    ],
  }),
  '{"messages": [{"role": "user", "content": "unterminated',
].join('\n')
