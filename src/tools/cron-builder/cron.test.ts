import { describe, expect, test } from 'vitest'
import {
  describeCron,
  describeGap,
  errorText,
  formatRun,
  nextRuns,
  parseCron,
  type ParsedCron,
} from './cron.ts'

function ok(expr: string): Extract<ParsedCron, { ok: true }> {
  const p = parseCron(expr, 'en')
  if (!p.ok) throw new Error(errorText('en', p.error))
  return p
}
const err = (expr: string, locale: 'en' | 'ar' = 'en') => {
  const p = parseCron(expr, locale)
  return p.ok ? null : errorText(locale, p.error)
}

describe('parseCron', () => {
  test('parses lists, ranges, steps and aliases', () => {
    const p = ok('*/15 9-17 1,15 jan-mar mon-fri')
    expect([...p.sets.minute]).toEqual([0, 15, 30, 45])
    expect(p.sets.hour.size).toBe(9)
    expect([...p.sets.dom]).toEqual([1, 15])
    expect([...p.sets.month]).toEqual([1, 2, 3])
    expect([...p.sets.dow]).toEqual([1, 2, 3, 4, 5])
  })

  test('7 is Sunday, and month names containing L or W are not Quartz', () => {
    expect([...ok('0 0 * * 7').sets.dow]).toEqual([0])
    expect([...ok('0 0 * * 5-7').sets.dow].sort()).toEqual([0, 5, 6])
    expect(ok('0 0 * jul wed').sets.month.has(7)).toBe(true)
  })

  test('expands @ shortcuts', () => {
    const p = ok('@daily')
    expect(p.expression).toBe('0 0 * * *')
    expect(p.shorthand).toBe('@daily')
  })

  test.each([
    ['', /Type a cron expression/],
    ['0 0 * * * *', /six fields/],
    ['0 0 *', /five fields; this has 3/],
    ['60 * * * *', /between 0 and 59, not 60/],
    ['0 0 L * *', /Quartz/],
    ['0 0 ? * 1#2', /Quartz/],
    ['*/0 * * * *', /invalid step/],
    ['5-1 * * * *', /runs backwards/],
    ['x * * * *', /not a valid minute/],
    ['@reboot', /no schedule/],
    ['@sometimes', /not a known shortcut/],
  ])('rejects %j', (expr, message) => {
    expect(err(expr)).toMatch(message)
  })

  test('errors are translated', () => {
    expect(err('0 0 *', 'ar')).toContain('خمسة حقول')
  })
})

describe('describeCron', () => {
  test.each([
    ['* * * * *', 'Every minute every day.'],
    ['*/5 * * * *', 'Every 5 minutes every day.'],
    ['0 3 * * *', 'At 03:00 every day.'],
    ['0 */2 * * *', 'At minute 0 of every 2 hours every day.'],
    ['0 9 * * 1-5', 'At 09:00 on Monday to Friday.'],
    ['0 0 1 * *', 'At 00:00 on day 1 of the month.'],
    ['30 8 * 6,12 *', 'At 08:30 in June and December.'],
    [
      '*/15 9-17 * * 1-5',
      'Every 15 minutes during hours 9 to 17 on Monday to Friday.',
    ],
  ])('%s', (expr, sentence) => {
    expect(describeCron(ok(expr), 'en')).toBe(sentence)
  })

  test('warns about the day-of-month OR day-of-week rule', () => {
    expect(describeCron(ok('0 0 1 * 1'), 'en')).toMatch(
      /on Monday or on day 1 of the month\. Both day fields are set/,
    )
  })

  test('Arabic sentence', () => {
    expect(describeCron(ok('0 9 * * 1-5'), 'ar')).toBe(
      'الساعة 09:00 أيام من الاثنين إلى الجمعة.',
    )
  })
})

describe('nextRuns', () => {
  const from = new Date(Date.UTC(2026, 0, 1, 10, 7, 30)) // Thursday

  test('lists the next runs in UTC', () => {
    const runs = nextRuns(ok('*/15 * * * *'), { from, count: 3, utc: true })
    expect(runs.map((d) => d.toISOString())).toEqual([
      '2026-01-01T10:15:00.000Z',
      '2026-01-01T10:30:00.000Z',
      '2026-01-01T10:45:00.000Z',
    ])
  })

  test('weekday rule skips the weekend', () => {
    const runs = nextRuns(ok('0 9 * * 1-5'), { from, count: 3, utc: true })
    expect(runs.map((d) => d.toISOString().slice(0, 10))).toEqual([
      '2026-01-02',
      '2026-01-05',
      '2026-01-06',
    ])
  })

  test('day-of-month OR day-of-week', () => {
    const runs = nextRuns(ok('0 0 1 * 1'), { from, count: 3, utc: true })
    expect(runs.map((d) => d.toISOString().slice(0, 10))).toEqual([
      '2026-01-05',
      '2026-01-12',
      '2026-01-19',
    ])
  })

  test('29 February is found, and an impossible date returns nothing quickly', () => {
    const leap = nextRuns(ok('0 0 29 2 *'), { from, count: 1, utc: true })
    expect(leap[0]!.toISOString()).toBe('2028-02-29T00:00:00.000Z')
    const t0 = performance.now()
    expect(nextRuns(ok('0 0 31 2 *'), { from, count: 5, utc: true })).toEqual(
      [],
    )
    expect(performance.now() - t0).toBeLessThan(500)
  })

  test('caps the count', () => {
    expect(
      nextRuns(ok('* * * * *'), { from, count: 1000, utc: true }),
    ).toHaveLength(50)
  })

  test('gap and formatting', () => {
    const runs = nextRuns(ok('0 */6 * * *'), { from, count: 2, utc: true })
    expect(describeGap(runs, 'en')).toBe('about every 6 hours')
    expect(formatRun(runs[0]!, true, 'en')).toMatch(/12:00/)
    expect(formatRun(runs[0]!, true, 'ar')).toMatch(/12:00/)
  })
})
