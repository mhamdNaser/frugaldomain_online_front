import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type FormEvent,
} from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { CopyButton, Segmented } from '../kit.tsx'
import { analyseText, formatNumber, type Script } from './estimate.ts'
import {
  costOf,
  COUNTER_IDS,
  formatContext,
  formatMoney,
  MODELS,
  PRICING_CHECKED,
  snippetFor,
  VENDORS,
  vendorById,
  type CounterId,
  type Model,
  type SnippetLanguage,
} from './pricing.ts'
import { counterLede, SAMPLE, tc, type TokenKey } from './strings.ts'

export const MAX_CHARS = 1_000_000
export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const MAX_CUSTOM = 10
const MAX_OUTPUT = 10_000_000
const MAX_CALLS = 100_000_000

type Sort = 'vendor' | 'cheapest' | 'dearest'

const SCRIPT_KEY: Record<Script, TokenKey> = {
  arabic: 'scriptArabic',
  latin: 'scriptLatin',
  cjk: 'scriptCjk',
  digits: 'scriptDigits',
}

const LANGUAGES: { value: SnippetLanguage; label: string }[] = [
  { value: 'python', label: 'Python' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'curl', label: 'cURL' },
]

/** First-strong isolate so "$1.20" keeps its order inside Arabic text. */
const isolate = (value: string) => `⁨${value}⁩`

/** Parses a non-negative number field; empty or invalid reads as 0. */
function readCount(value: string, max: number): number {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0
}

interface Custom {
  id: string
  name: string
  input: number
  output: number
}

export default function TokenCalculator({ locale }: { locale: Locale }) {
  const s = (key: TokenKey, vars?: Record<string, string | number>) =>
    tc(locale, key, vars)
  const id = useId()
  const [text, setText] = useState(SAMPLE)
  const [fileError, setFileError] = useState('')
  const [outputTokens, setOutputTokens] = useState('800')
  const [callsPerDay, setCallsPerDay] = useState('1000')
  const [cachedShare, setCachedShare] = useState(0)
  const [vendorFilter, setVendorFilter] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('vendor')
  const [counter, setCounter] = useState<CounterId>('anthropic')
  const [language, setLanguage] = useState<SnippetLanguage>('python')
  const [custom, setCustom] = useState<Custom[]>([])
  const [draft, setDraft] = useState({ name: '', input: '', output: '' })
  const [draftError, setDraftError] = useState('')
  const [nextId, setNextId] = useState(1)

  const deferred = useDeferredValue(text)
  const tooLong = deferred.length > MAX_CHARS
  const analysis = useMemo(
    () => analyseText(tooLong ? '' : deferred),
    [deferred, tooLong],
  )

  const models = useMemo<Model[]>(
    () => [
      ...MODELS,
      ...custom.map((c) => ({
        id: c.id,
        name: c.name,
        vendor: 'custom',
        context: null,
        input: c.input,
        output: c.output,
        cachedInput: null,
      })),
    ],
    [custom],
  )

  const out = readCount(outputTokens, MAX_OUTPUT)
  const calls = readCount(callsPerDay, MAX_CALLS)

  const rows = useMemo(() => {
    const visible = vendorFilter.length
      ? models.filter(
          (m) => vendorFilter.includes(m.vendor) || m.vendor === 'custom',
        )
      : models
    const computed = visible.map((model) => {
      const cost = costOf({
        inputTokens: analysis.tokens,
        outputTokens: out,
        model,
        cachedShare: cachedShare / 100,
      })
      return {
        model,
        cost,
        perCall: cost.total,
        perDay: cost.total * calls,
        perMonth: cost.total * calls * 30,
        fits: model.context
          ? cost.inputTokens + cost.outputTokens <= model.context
          : null,
      }
    })
    if (sort === 'cheapest') computed.sort((a, b) => a.perCall - b.perCall)
    if (sort === 'dearest') computed.sort((a, b) => b.perCall - a.perCall)
    return computed
  }, [models, vendorFilter, analysis.tokens, out, calls, cachedShare, sort])

  let cheapest = rows[0]
  let dearest = rows[0]
  for (const row of rows) {
    if (cheapest && row.perCall < cheapest.perCall) cheapest = row
    if (dearest && row.perCall > dearest.perCall) dearest = row
  }

  async function openFile(file: File) {
    setFileError('')
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        s('fileTooBig', { max: formatBytes(locale, MAX_FILE_BYTES) }),
      )
      return
    }
    try {
      setText(await file.text())
    } catch {
      setFileError(s('fileUnreadable'))
    }
  }

  function addCustom(e: FormEvent) {
    e.preventDefault()
    const name = draft.name.trim()
    const input = Number(draft.input)
    const output = Number(draft.output)
    if (custom.length >= MAX_CUSTOM) {
      setDraftError(s('ownRateFull', { max: MAX_CUSTOM }))
      return
    }
    if (
      !name ||
      draft.input.trim() === '' ||
      draft.output.trim() === '' ||
      !(input >= 0) ||
      !(output >= 0)
    ) {
      setDraftError(s('ownRateInvalid'))
      return
    }
    setDraftError('')
    setCustom((list) => [
      ...list,
      { id: `custom-${nextId}`, name, input, output },
    ])
    setNextId((n) => n + 1)
    setDraft({ name: '', input: '', output: '' })
  }

  const toggleVendor = (vendorId: string) =>
    setVendorFilter((list) =>
      list.includes(vendorId)
        ? list.filter((v) => v !== vendorId)
        : [...list, vendorId],
    )

  const snippet = snippetFor(counter, language)
  const scriptLabel = s(SCRIPT_KEY[analysis.script])

  return (
    <div className="token-calc">
      <div className="tool-cols wide-start">
        <section>
          <div className="field">
            <label htmlFor={`${id}-text`}>{s('textLabel')}</label>
            <p id={`${id}-text-hint`} className="hint">
              {s('textHint')}
            </p>
            <textarea
              id={`${id}-text`}
              className="mono"
              dir="auto"
              spellCheck={false}
              value={text}
              aria-describedby={`${id}-text-hint ${id}-summary`}
              aria-invalid={tooLong}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <div className="tool-bar">
            <label htmlFor={`${id}-file`} className="button-outline small">
              {s('openFile')}
            </label>
            <input
              id={`${id}-file`}
              type="file"
              accept=".txt,.md,.json,.jsonl,.js,.ts,.py,.php,.csv,.xml,.html,text/*"
              className="visually-hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void openFile(file)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setFileError('')
                setText(SAMPLE)
              }}
            >
              {s('sample')}
            </button>
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setFileError('')
                setText('')
              }}
            >
              {s('clear')}
            </button>
          </div>
          <div aria-live="polite">
            {fileError && (
              <p className="error" role="alert">
                {fileError}
              </p>
            )}
            {tooLong && (
              <p className="error" role="alert">
                {s('tooLong', {
                  count: formatNumber(deferred.length),
                  max: formatNumber(MAX_CHARS),
                })}
              </p>
            )}
          </div>
          <div className="stat-row">
            <div>
              <span>{s('tokens')}</span>
              <strong>≈ {formatNumber(analysis.tokens)}</strong>
              <span>
                {s('range', {
                  low: formatNumber(analysis.low),
                  high: formatNumber(analysis.high),
                })}
              </span>
            </div>
            <div>
              <span>{s('characters')}</span>
              <strong>{formatNumber(analysis.characters)}</strong>
            </div>
            <div>
              <span>{s('words')}</span>
              <strong>{formatNumber(analysis.words)}</strong>
            </div>
            <div>
              <span>{s('perToken')}</span>
              <strong>
                {analysis.tokens
                  ? (analysis.characters / analysis.tokens).toFixed(1)
                  : '–'}
              </strong>
            </div>
          </div>
          <output id={`${id}-summary`} className="visually-hidden">
            {s('summary', {
              tokens: formatNumber(analysis.tokens),
              low: formatNumber(analysis.low),
              high: formatNumber(analysis.high),
            })}
          </output>
          <p className="notice">
            {s(analysis.looksLikeCode ? 'detectedCode' : 'detected', {
              script: scriptLabel,
            })}{' '}
            {s('estimateNote')}
          </p>
        </section>

        <section aria-labelledby={`${id}-assume`}>
          <h2 id={`${id}-assume`}>{s('assumptions')}</h2>
          <div className="field">
            <label htmlFor={`${id}-out`}>{s('outputTokens')}</label>
            <input
              id={`${id}-out`}
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_OUTPUT}
              value={outputTokens}
              aria-describedby={`${id}-out-hint`}
              onChange={(e) => setOutputTokens(e.target.value)}
            />
            <p id={`${id}-out-hint`} className="hint">
              {s('outputTokensHint')}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-calls`}>{s('callsPerDay')}</label>
            <input
              id={`${id}-calls`}
              type="number"
              inputMode="numeric"
              min={0}
              max={MAX_CALLS}
              value={callsPerDay}
              aria-describedby={`${id}-calls-hint`}
              onChange={(e) => setCallsPerDay(e.target.value)}
            />
            <p id={`${id}-calls-hint`} className="hint">
              {s('callsPerDayHint')}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-cache`}>
              {s('cacheShare', { share: cachedShare })}
            </label>
            <input
              id={`${id}-cache`}
              type="range"
              min={0}
              max={100}
              step={5}
              value={cachedShare}
              aria-describedby={`${id}-cache-hint`}
              onChange={(e) => setCachedShare(Number(e.target.value))}
            />
            <p id={`${id}-cache-hint`} className="hint">
              {s('cacheShareHint')}
            </p>
          </div>

          {cheapest && dearest && cheapest.model.id !== dearest.model.id && (
            <dl className="token-calc-extremes">
              <div>
                <dt>{s('cheapest')}</dt>
                <dd>
                  <strong>{cheapest.model.name}</strong>
                  <span>
                    {s('perMonthAmount', {
                      amount: isolate(formatMoney(cheapest.perMonth)),
                    })}
                  </span>
                </dd>
              </div>
              <div>
                <dt>{s('dearest')}</dt>
                <dd>
                  <strong>{dearest.model.name}</strong>
                  <span>
                    {s('perMonthAmount', {
                      amount: isolate(formatMoney(dearest.perMonth)),
                    })}
                  </span>
                  {cheapest.perCall > 0 && (
                    <span>
                      {s('times', {
                        n: (dearest.perCall / cheapest.perCall).toFixed(0),
                      })}
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          )}

          <details className="token-calc-own">
            <summary>{s('ownRate')}</summary>
            <p className="hint">{s('ownRateHint')}</p>
            <form onSubmit={addCustom} noValidate>
              <div className="field">
                <label htmlFor={`${id}-cname`}>{s('modelName')}</label>
                <input
                  id={`${id}-cname`}
                  maxLength={60}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div className="token-calc-pair">
                <div className="field">
                  <label htmlFor={`${id}-cin`}>{s('inputPrice')}</label>
                  <input
                    id={`${id}-cin`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    dir="ltr"
                    value={draft.input}
                    onChange={(e) =>
                      setDraft({ ...draft, input: e.target.value })
                    }
                  />
                </div>
                <div className="field">
                  <label htmlFor={`${id}-cout`}>{s('outputPrice')}</label>
                  <input
                    id={`${id}-cout`}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    dir="ltr"
                    value={draft.output}
                    onChange={(e) =>
                      setDraft({ ...draft, output: e.target.value })
                    }
                  />
                </div>
              </div>
              <div aria-live="polite">
                {draftError && (
                  <p className="error" role="alert">
                    {draftError}
                  </p>
                )}
              </div>
              <button type="submit" className="button small">
                {s('addRow')}
              </button>
            </form>
            {custom.length > 0 && (
              <ul className="chip-list">
                {custom.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      className="chip"
                      aria-label={s('remove', { name: c.name })}
                      onClick={() =>
                        setCustom((list) => list.filter((x) => x.id !== c.id))
                      }
                    >
                      {c.name} ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </details>
        </section>
      </div>

      <section className="tool-group" aria-labelledby={`${id}-cost`}>
        <h2 id={`${id}-cost`}>{s('costTitle')}</h2>
        <p className="notice">{s('pricesStamp', { date: PRICING_CHECKED })}</p>
        <div className="tool-bar">
          <Segmented
            legend={s('sortBy')}
            value={sort}
            onChange={setSort}
            options={[
              { value: 'vendor', label: s('sortVendor') },
              { value: 'cheapest', label: s('sortCheapest') },
              { value: 'dearest', label: s('sortDearest') },
            ]}
          />
        </div>
        <fieldset className="token-calc-providers">
          <legend>{s('providers')}</legend>
          <ul className="chip-list">
            <li>
              <button
                type="button"
                className="chip"
                aria-pressed={vendorFilter.length === 0}
                onClick={() => setVendorFilter([])}
              >
                {s('allProviders')}
              </button>
            </li>
            {VENDORS.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={vendorFilter.includes(v.id)}
                  onClick={() => toggleVendor(v.id)}
                >
                  {v.name[locale]}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
        <div className="table-wrap">
          <table className="table">
            <caption className="visually-hidden">
              {s('costCaption', {
                shown: rows.length,
                total: models.length,
                date: PRICING_CHECKED,
              })}
            </caption>
            <thead>
              <tr>
                <th scope="col">{s('colModel')}</th>
                <th scope="col">{s('colRate')}</th>
                <th scope="col">{s('colCall')}</th>
                <th scope="col">{s('colDay')}</th>
                <th scope="col">{s('colMonth')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const vendor = vendorById(row.model.vendor)
                const size = formatContext(row.model.context)
                const factor = row.model.tokenFactor ?? 1
                return (
                  <tr key={row.model.id}>
                    <th scope="row" className="token-calc-model">
                      <strong>{row.model.name}</strong>
                      <span className="hint">
                        {vendor ? vendor.name[locale] : s('yourRate')}
                        {size ? ` · ${s('context', { size })}` : ''}
                      </span>
                      {row.fits === false && (
                        <span className="tag tag-danger">
                          {s('overContext')}
                        </span>
                      )}
                      {factor !== 1 && (
                        <span className="hint">
                          {s('factorNote', {
                            tokens: formatNumber(row.cost.inputTokens),
                            percent: Math.round((factor - 1) * 100),
                          })}
                        </span>
                      )}
                      {row.model.note && (
                        <span className="hint">{row.model.note[locale]}</span>
                      )}
                    </th>
                    <td className="num">
                      <span dir="ltr">
                        ${row.model.input} / ${row.model.output}
                      </span>
                      <span className="token-calc-sub">
                        {typeof row.model.cachedInput === 'number'
                          ? s('cacheRead', {
                              price: isolate(`$${row.model.cachedInput}`),
                            })
                          : s('noCache')}
                      </span>
                    </td>
                    <td className="num" dir="ltr">
                      {formatMoney(row.perCall)}
                    </td>
                    <td className="num" dir="ltr">
                      {formatMoney(row.perDay)}
                    </td>
                    <td className="num" dir="ltr">
                      <strong>{formatMoney(row.perMonth)}</strong>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <h3>{s('sources')}</h3>
        <ul className="token-calc-sources">
          {VENDORS.map((v) => (
            <li key={v.id}>
              <strong>{v.name[locale]}</strong>{' '}
              <a href={v.source} target="_blank" rel="noopener noreferrer">
                {v.sourceLabel}
                <span className="visually-hidden"> {s('opensNewTab')}</span>
              </a>{' '}
              <span className="hint">
                · {s('checked', { date: v.checked })}
              </span>
              {v.note && (
                <span className="hint token-calc-sub">{v.note[locale]}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="tool-group" aria-labelledby={`${id}-exact`}>
        <h2 id={`${id}-exact`}>{s('exactTitle')}</h2>
        <p>{counterLede[counter][locale]}</p>
        <div className="tool-bar">
          <Segmented
            legend={s('provider')}
            value={counter}
            onChange={setCounter}
            options={COUNTER_IDS.map((c) => ({
              value: c,
              label:
                c === 'compatible'
                  ? s('compatible')
                  : (vendorById(c)?.name[locale] ?? c),
            }))}
          />
          <Segmented
            legend={s('snippetLanguage')}
            value={language}
            onChange={setLanguage}
            options={LANGUAGES}
          />
        </div>
        <pre className="code-out wrap" dir="ltr">
          <code>{snippet}</code>
        </pre>
        <div className="tool-bar">
          <CopyButton text={snippet} locale={locale} label={s('copySnippet')} />
        </div>
      </section>
    </div>
  )
}
