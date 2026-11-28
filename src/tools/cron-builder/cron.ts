import type { Locale } from '../../i18n.ts'
import { c, DAY_NAMES, MONTH_NAMES, type CronKey } from './strings.ts'

/**
 * Standard five-field cron (Vixie / POSIX style): parse, describe, and run
 * forward to list the next firing times. Six-field (seconds) expressions and
 * the Quartz extensions L, W, # and ? are rejected rather than half-understood.
 */

export const MAX_EXPRESSION = 200
export const MAX_RUNS = 50

export interface CronError {
  key: CronKey
  vars?: Record<string, string | number>
}

export interface CronSets {
  minute: Set<number>
  hour: Set<number>
  dom: Set<number>
  month: Set<number>
  dow: Set<number>
}

export type ParsedCron =
  | {
      ok: true
      /** Five fields, after expanding a shortcut. */
      expression: string
      /** The @shortcut that was typed, if any. */
      shorthand: string | null
      raw: Record<keyof CronSets, string>
      sets: CronSets
    }
  | { ok: false; error: CronError }

interface FieldDef {
  key: keyof CronSets
  name: CronKey
  min: number
  max: number
  aliases?: Record<string, number>
}

const MONTH_ALIASES: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
}
const DAY_ALIASES: Record<string, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  fri: 5,
  sat: 6,
}

const FIELDS: readonly FieldDef[] = [
  { key: 'minute', name: 'fMinute', min: 0, max: 59 },
  { key: 'hour', name: 'fHour', min: 0, max: 23 },
  { key: 'dom', name: 'fDom', min: 1, max: 31 },
  { key: 'month', name: 'fMonth', min: 1, max: 12, aliases: MONTH_ALIASES },
  // 7 is accepted as Sunday and folded into 0 below.
  { key: 'dow', name: 'fDow', min: 0, max: 7, aliases: DAY_ALIASES },
]

export const SHORTHANDS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
}

export const PRESETS: readonly { key: CronKey; value: string }[] = [
  { key: 'pEveryMinute', value: '* * * * *' },
  { key: 'pEvery5', value: '*/5 * * * *' },
  { key: 'pEvery15', value: '*/15 * * * *' },
  { key: 'pHourly', value: '0 * * * *' },
  { key: 'pEvery2h', value: '0 */2 * * *' },
  { key: 'pDaily3', value: '0 3 * * *' },
  { key: 'pWeekdays9', value: '0 9 * * 1-5' },
  { key: 'pSunday', value: '0 0 * * 0' },
  { key: 'pMonthly', value: '0 0 1 * *' },
  { key: 'pWorkHours', value: '*/15 9-17 * * 1-5' },
]

class FieldError extends Error {
  readonly error: CronError
  constructor(error: CronError) {
    super(error.key)
    this.error = error
  }
}

function toNumber(token: string, field: FieldDef, locale: Locale): number {
  let value: number | undefined
  if (/^\d{1,2}$/.test(token)) value = Number(token)
  else if (field.aliases && /^[a-z]{3,9}$/.test(token))
    value = field.aliases[token.slice(0, 3)]
  if (value === undefined)
    throw new FieldError({
      key: 'eToken',
      vars: { token, field: c(locale, field.name) },
    })
  if (value < field.min || value > field.max)
    throw new FieldError({
      key: 'eRange',
      vars: {
        field: c(locale, field.name),
        min: field.min,
        max: field.key === 'dow' ? 6 : field.max,
        value,
      },
    })
  return value
}

function parseField(raw: string, field: FieldDef, locale: Locale): Set<number> {
  const name = c(locale, field.name)
  const text = raw.trim().toLowerCase()
  if (!text) throw new FieldError({ key: 'eFieldEmpty', vars: { field: name } })
  const quartz =
    /[#?]/.test(text) ||
    text.split(/[,/-]/).some((token) => /^\d*(l|w|lw)$/.test(token))
  if (quartz)
    throw new FieldError({ key: 'eQuartz', vars: { field: name, text: raw } })

  const values = new Set<number>()
  for (const part of text.split(',')) {
    const pieces = part.split('/')
    const range = pieces[0] ?? ''
    const stepText = pieces[1]
    if (
      pieces.length > 2 ||
      (stepText !== undefined && !/^\d+$/.test(stepText))
    )
      throw new FieldError({ key: 'eStep', vars: { part, field: name } })
    const step = stepText === undefined ? 1 : Number(stepText)
    if (step < 1)
      throw new FieldError({ key: 'eStep', vars: { part, field: name } })

    let from: number
    let to: number
    if (range === '*') {
      from = field.min
      to = field.key === 'dow' ? 6 : field.max
    } else if (range.includes('-')) {
      const ends = range.split('-')
      if (ends.length !== 2)
        throw new FieldError({
          key: 'eToken',
          vars: { token: part, field: name },
        })
      from = toNumber(ends[0]!, field, locale)
      to = toNumber(ends[1]!, field, locale)
    } else {
      from = toNumber(range, field, locale)
      to = stepText === undefined ? from : field.max
    }
    if (from > to)
      throw new FieldError({ key: 'eBackwards', vars: { part, field: name } })
    for (let v = from; v <= to; v += step)
      values.add(field.key === 'dow' && v === 7 ? 0 : v)
  }
  return values
}

export function parseCron(expression: string, locale: Locale): ParsedCron {
  const input = expression.trim()
  if (!input) return { ok: false, error: { key: 'eEmpty' } }
  if (input.length > MAX_EXPRESSION)
    return {
      ok: false,
      error: { key: 'eTooLong', vars: { max: MAX_EXPRESSION } },
    }

  let normalised = input
  let shorthand: string | null = null
  if (input.startsWith('@')) {
    const lower = input.toLowerCase()
    if (lower === '@reboot') return { ok: false, error: { key: 'eReboot' } }
    const expanded = SHORTHANDS[lower]
    if (!expanded)
      return {
        ok: false,
        error: { key: 'eUnknownShort', vars: { text: input } },
      }
    normalised = expanded
    shorthand = lower
  }

  const parts = normalised.split(/\s+/)
  if (parts.length === 6) return { ok: false, error: { key: 'eSix' } }
  if (parts.length !== 5)
    return {
      ok: false,
      error: { key: 'eCount', vars: { count: parts.length } },
    }

  try {
    const [minute, hour, dom, month, dow] = FIELDS.map((field, i) =>
      parseField(parts[i]!, field, locale),
    ) as [Set<number>, Set<number>, Set<number>, Set<number>, Set<number>]
    return {
      ok: true,
      expression: parts.join(' '),
      shorthand,
      raw: {
        minute: parts[0]!,
        hour: parts[1]!,
        dom: parts[2]!,
        month: parts[3]!,
        dow: parts[4]!,
      },
      sets: { minute, hour, dom, month, dow },
    }
  } catch (e) {
    if (e instanceof FieldError) return { ok: false, error: e.error }
    throw e
  }
}

export const errorText = (locale: Locale, error: CronError) =>
  c(locale, error.key, error.vars)

/* ---------- Description ---------- */

const pad = (n: number) => String(n).padStart(2, '0')
const sorted = (set: Set<number>) => [...set].sort((a, b) => a - b)

/** Cron treats a day field that starts with "*" as unrestricted (Vixie rule). */
const restricted = (raw: string) => !raw.startsWith('*')

/** Collapse runs of three or more consecutive values into "a to b". */
function compress(
  locale: Locale,
  values: number[],
  format: (n: number) => string = String,
): string[] {
  const out: string[] = []
  for (let i = 0; i < values.length;) {
    let j = i
    while (j + 1 < values.length && values[j + 1] === values[j]! + 1) j++
    if (j - i >= 2)
      out.push(
        c(locale, 'range', {
          from: format(values[i]!),
          to: format(values[j]!),
        }),
      )
    else for (let k = i; k <= j; k++) out.push(format(values[k]!))
    i = j + 1
  }
  return out
}

function list(locale: Locale, items: string[], joiner: 'and' | 'or' = 'and') {
  if (items.length <= 1) return items.join('')
  return c(locale, joiner, {
    items: items.slice(0, -1).join(c(locale, 'listSep')),
    last: items[items.length - 1]!,
  })
}

function stepOf(raw: string): number | null {
  const m = /^\*\/(\d+)$/.exec(raw)
  return m ? Number(m[1]) : null
}

/** A plain-language sentence, in the given language. */
export function describeCron(
  parsed: Extract<ParsedCron, { ok: true }>,
  locale: Locale,
): string {
  const { raw, sets } = parsed
  const minutes = sorted(sets.minute)
  const hours = sorted(sets.hour)
  const minuteStep = stepOf(raw.minute)
  const hourStep = stepOf(raw.hour)
  const everyMinute = minutes.length === 60
  const everyHour = hours.length === 24
  const minuteList = () => list(locale, compress(locale, minutes))
  const hourList = () => list(locale, compress(locale, hours))

  let time: string
  if (everyMinute && everyHour) time = c(locale, 'dEveryMinute')
  else if (everyHour)
    time =
      minuteStep && minuteStep > 1
        ? c(locale, 'dEveryNMinutes', { n: minuteStep })
        : c(locale, 'dMinutesOfHour', { minutes: minuteList() })
  else if (everyMinute)
    time = c(locale, 'dEveryMinuteDuring', { hours: hourList() })
  else if (minuteStep && minuteStep > 1)
    time = c(locale, 'dEveryNMinutesDuring', {
      n: minuteStep,
      hours: hourList(),
    })
  else if (minutes.length === 1 && hourStep && hourStep > 1)
    time = c(locale, 'dEveryNHours', { m: minutes[0]!, n: hourStep })
  else if (minutes.length === 1 && hours.length <= 6)
    time = c(locale, 'dAt', {
      times: list(
        locale,
        hours.map((h) => `${pad(h)}:${pad(minutes[0]!)}`),
      ),
    })
  else
    time = c(locale, 'dMinutesPast', {
      minutes: minuteList(),
      hours: hourList(),
    })

  const parts = [time]
  const domSet = restricted(raw.dom)
  const dowSet = restricted(raw.dow)
  if (dowSet)
    parts.push(
      c(locale, 'dOnDays', {
        days: list(
          locale,
          compress(locale, sorted(sets.dow), (d) => DAY_NAMES[locale][d]!),
        ),
      }),
    )
  if (domSet)
    parts.push(
      c(locale, dowSet ? 'dOrDates' : 'dOnDates', {
        dates: list(locale, compress(locale, sorted(sets.dom)), 'or'),
      }),
    )
  if (sets.month.size < 12)
    parts.push(
      c(locale, 'dInMonths', {
        months: list(
          locale,
          compress(
            locale,
            sorted(sets.month),
            (m) => MONTH_NAMES[locale][m - 1]!,
          ),
        ),
      }),
    )
  if (!domSet && !dowSet && sets.month.size === 12 && sets.dom.size === 31)
    parts.push(c(locale, 'dEveryDay'))
  else if (!domSet && sets.dom.size < 31)
    // e.g. "*/2" in the day-of-month field
    parts.push(
      c(locale, 'dOnDates', {
        dates: list(locale, compress(locale, sorted(sets.dom)), 'or'),
      }),
    )

  let sentence = `${parts.join(' ')}.`
  if (domSet && dowSet) sentence += ` ${c(locale, 'dOrNote')}`
  return sentence
}

/* ---------- Next runs ---------- */

/**
 * The next `count` times the expression fires after `from`, in the visitor's
 * local time zone or in UTC. Skips whole days and hours that cannot match,
 * so even a schedule that never fires finishes quickly (four-year horizon).
 */
export function nextRuns(
  parsed: Extract<ParsedCron, { ok: true }>,
  { from, count, utc }: { from: Date; count: number; utc: boolean },
): Date[] {
  const { sets, raw } = parsed
  const n = Math.max(0, Math.min(MAX_RUNS, count))
  const get = utc
    ? {
        min: (d: Date) => d.getUTCMinutes(),
        hour: (d: Date) => d.getUTCHours(),
        date: (d: Date) => d.getUTCDate(),
        month: (d: Date) => d.getUTCMonth() + 1,
        day: (d: Date) => d.getUTCDay(),
      }
    : {
        min: (d: Date) => d.getMinutes(),
        hour: (d: Date) => d.getHours(),
        date: (d: Date) => d.getDate(),
        month: (d: Date) => d.getMonth() + 1,
        day: (d: Date) => d.getDay(),
      }
  const domSet = restricted(raw.dom)
  const dowSet = restricted(raw.dow)
  const dayMatches = (d: Date) => {
    if (!sets.month.has(get.month(d))) return false
    const dom = sets.dom.has(get.date(d))
    const dow = sets.dow.has(get.day(d))
    if (domSet && dowSet) return dom || dow
    return dom && dow
  }

  const found: Date[] = []
  const cursor = new Date(Math.floor(from.getTime() / 60000) * 60000 + 60000)
  const limit = from.getTime() + 4 * 366 * 86_400_000
  while (found.length < n && cursor.getTime() < limit) {
    if (!dayMatches(cursor)) {
      if (utc) cursor.setUTCHours(24, 0, 0, 0)
      else cursor.setHours(24, 0, 0, 0)
      continue
    }
    if (!sets.hour.has(get.hour(cursor))) {
      if (utc) cursor.setUTCMinutes(60, 0, 0)
      else cursor.setMinutes(60, 0, 0)
      continue
    }
    if (sets.minute.has(get.min(cursor))) found.push(new Date(cursor))
    cursor.setTime(cursor.getTime() + 60000)
  }
  return found
}

/** Arabic keeps Western digits so dates read against the expression. */
export function formatRun(date: Date, utc: boolean, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: utc ? 'UTC' : undefined,
  }).format(date)
}

/** "about every 15 minutes", from the gap between the first two runs. */
export function describeGap(runs: Date[], locale: Locale): string | null {
  if (runs.length < 2) return null
  const minutes = Math.round((runs[1]!.getTime() - runs[0]!.getTime()) / 60000)
  if (minutes < 60)
    return minutes === 1
      ? c(locale, 'gMinute')
      : c(locale, 'gMinutes', { n: minutes })
  const hours = Math.round(minutes / 60)
  if (hours < 48)
    return hours === 1 ? c(locale, 'gHour') : c(locale, 'gHours', { n: hours })
  const days = Math.round(hours / 24)
  return days === 1 ? c(locale, 'gDay') : c(locale, 'gDays', { n: days })
}
