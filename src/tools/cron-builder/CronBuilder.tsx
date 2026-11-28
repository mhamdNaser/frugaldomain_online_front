import { useDeferredValue, useEffect, useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { CopyButton, Segmented } from '../kit.tsx'
import {
  describeCron,
  describeGap,
  errorText,
  formatRun,
  MAX_EXPRESSION,
  nextRuns,
  parseCron,
  PRESETS,
} from './cron.ts'
import { c, type CronKey } from './strings.ts'

const FIELD_EDITORS: readonly { title: CronKey; hint: CronKey }[] = [
  { title: 'fMinuteTitle', hint: 'minuteHint' },
  { title: 'fHourTitle', hint: 'hourHint' },
  { title: 'fDomTitle', hint: 'domHint' },
  { title: 'fMonthTitle', hint: 'monthHint' },
  { title: 'fDowTitle', hint: 'dowHint' },
]

const COUNTS = ['5', '10', '20'] as const
type Zone = 'local' | 'utc'

export default function CronBuilder({ locale }: { locale: Locale }) {
  const id = useId()
  const other: Locale = locale === 'en' ? 'ar' : 'en'
  const [expression, setExpression] = useState('*/15 9-17 * * 1-5')
  const [zone, setZone] = useState<Zone>('local')
  const [count, setCount] = useState<(typeof COUNTS)[number]>('10')
  // The clock and time zone exist only in the browser: set after hydration.
  const [clock, setClock] = useState<{ now: number; tz: string } | null>(null)

  useEffect(() => {
    const tick = () =>
      setClock({
        now: Date.now(),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      })
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])

  const deferred = useDeferredValue(expression)
  const parsed = useMemo(() => parseCron(deferred, locale), [deferred, locale])
  const runs = useMemo(
    () =>
      parsed.ok && clock
        ? nextRuns(parsed, {
            from: new Date(clock.now),
            count: Number(count),
            utc: zone === 'utc',
          })
        : null,
    [parsed, clock, count, zone],
  )

  const parts = expression.trim().split(/\s+/)
  const shorthand = expression.trim().startsWith('@')

  function setField(index: number, value: string) {
    const next = shorthand && parsed.ok ? parsed.expression.split(' ') : parts
    while (next.length < 5) next.push('*')
    next[index] = value.replace(/\s+/g, '') || '*'
    setExpression(next.slice(0, 5).join(' '))
  }

  const gap = runs ? describeGap(runs, locale) : null

  return (
    <div className="tool-cols">
      <div>
        <h2 className="h3" id={`${id}-presets`}>
          {c(locale, 'presets')}
        </h2>
        <p className="hint">{c(locale, 'presetsHint')}</p>
        <ul className="chip-list" aria-labelledby={`${id}-presets`}>
          {PRESETS.map((p) => (
            <li key={p.value}>
              <button
                type="button"
                className="chip"
                aria-pressed={expression.trim() === p.value}
                onClick={() => setExpression(p.value)}
              >
                {c(locale, p.key)}
              </button>
            </li>
          ))}
        </ul>

        <div className="field">
          <label htmlFor={`${id}-expr`}>{c(locale, 'expression')}</label>
          <div className="tool-bar">
            <input
              id={`${id}-expr`}
              className="grow mono cron-builder-expr"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              maxLength={MAX_EXPRESSION}
              value={expression}
              aria-describedby={`${id}-expr-hint ${id}-meaning`}
              onChange={(e) => setExpression(e.target.value)}
            />
            <CopyButton
              text={parsed.ok ? parsed.expression : expression}
              locale={locale}
              label={c(locale, 'copyExpr')}
            />
          </div>
          <p id={`${id}-expr-hint`} className="hint">
            {c(locale, 'expressionHint')}
          </p>
        </div>

        <fieldset className="cron-builder-fields">
          <legend>{c(locale, 'fieldsLegend')}</legend>
          {FIELD_EDITORS.map((f, i) => (
            <div className="field" key={f.title}>
              <label htmlFor={`${id}-f${i}`}>{c(locale, f.title)}</label>
              <input
                id={`${id}-f${i}`}
                className="mono"
                dir="ltr"
                spellCheck={false}
                autoComplete="off"
                maxLength={60}
                value={
                  shorthand && parsed.ok
                    ? (parsed.expression.split(' ')[i] ?? '')
                    : (parts[i] ?? '')
                }
                aria-describedby={`${id}-f${i}-hint`}
                onChange={(e) => setField(i, e.target.value)}
              />
              <p id={`${id}-f${i}-hint`} className="hint">
                {c(locale, f.hint)}
              </p>
            </div>
          ))}
        </fieldset>
      </div>

      <div>
        <h2 className="h3">{c(locale, 'meaning')}</h2>
        <div id={`${id}-meaning`} aria-live="polite">
          {parsed.ok ? (
            <>
              <p className="ok">
                <strong>{describeCron(parsed, locale)}</strong>
              </p>
              <p className="hint">
                {c(locale, 'inOtherLanguage')}:{' '}
                <span lang={other} dir={other === 'ar' ? 'rtl' : 'ltr'}>
                  {describeCron(parsed, other)}
                </span>
              </p>
              {parsed.shorthand && (
                <p className="hint">
                  {c(locale, 'expandsTo', {
                    short: parsed.shorthand,
                    expr: parsed.expression,
                  })}
                </p>
              )}
            </>
          ) : (
            <p className="error" role="alert">
              {errorText(locale, parsed.error)}
            </p>
          )}
        </div>

        <h2 className="h3">{c(locale, 'nextRuns')}</h2>
        <div className="tool-bar">
          <Segmented
            legend={c(locale, 'showIn')}
            options={[
              { value: 'local', label: c(locale, 'zoneLocal') },
              { value: 'utc', label: c(locale, 'zoneUtc') },
            ]}
            value={zone}
            onChange={setZone}
          />
          <Segmented
            legend={c(locale, 'runCount')}
            options={COUNTS.map((n) => ({ value: n, label: n }))}
            value={count}
            onChange={setCount}
          />
        </div>
        <div aria-live="polite">
          {!parsed.ok ? (
            <p className="status">{c(locale, 'fixFirst')}</p>
          ) : !runs || !clock ? (
            <p className="status">{c(locale, 'computing')}</p>
          ) : runs.length === 0 ? (
            <p className="status">{c(locale, 'noRuns')}</p>
          ) : (
            <>
              <p className="hint">
                {zone === 'utc'
                  ? c(locale, 'utcNote')
                  : c(locale, 'zoneNote', { zone: clock.tz })}{' '}
                {gap && c(locale, 'frequency', { gap })}
              </p>
              <ol className="issue-list cron-builder-runs">
                {runs.map((run, i) => (
                  <li key={run.getTime()} className={i === 0 ? 'warn' : ''}>
                    <time dateTime={run.toISOString()} className="mono">
                      {formatRun(run, zone === 'utc', locale)}
                    </time>
                    {i === 0 && (
                      <span className="tag">{c(locale, 'next')}</span>
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
