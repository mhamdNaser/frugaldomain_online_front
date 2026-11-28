import { useDeferredValue, useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop } from '../kit.tsx'
import {
  cleanJsonl,
  DEFAULT_CONTEXT_LIMIT,
  inspectJsonl,
  JSONL_SAMPLE,
  type Issue,
  type LineReport,
} from './jsonl.ts'
import { formatKey, issueKey, j } from './strings.ts'
import { readTextFile } from './textFile.ts'
import { formatNumber } from './tokens.ts'

const MAX_FILE_BYTES = 20 * 1024 * 1024
/** Files above this are checked but not put into the (slow) textarea. */
const MAX_EDITABLE = 1_000_000
const MAX_PASTE = 5_000_000
const MAX_SHOWN = 500

type Filter = 'all' | 'errors' | 'warnings' | 'duplicates'

const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`

export default function JsonlValidator({ locale }: { locale: Locale }) {
  const id = useId()
  const n = (value: number) => formatNumber(value, locale)
  const [text, setText] = useState(JSONL_SAMPLE)
  const [bigFile, setBigFile] = useState<{
    name: string
    size: number
    text: string
  } | null>(null)
  const [fileError, setFileError] = useState('')
  const [limitInput, setLimitInput] = useState(String(DEFAULT_CONTEXT_LIMIT))
  const [filter, setFilter] = useState<Filter>('all')
  const [dropInvalid, setDropInvalid] = useState(true)
  const [dropDuplicates, setDropDuplicates] = useState(true)

  const source = bigFile ? bigFile.text : text
  const pasteTooLarge = !bigFile && text.length > MAX_PASTE
  const contextLimit = Number(limitInput) || DEFAULT_CONTEXT_LIMIT
  const deferredSource = useDeferredValue(pasteTooLarge ? '' : source)
  const deferredLimit = useDeferredValue(contextLimit)
  const stale = deferredSource !== (pasteTooLarge ? '' : source)

  const report = useMemo(
    () => inspectJsonl(deferredSource, deferredLimit),
    [deferredSource, deferredLimit],
  )
  const { summary } = report
  const cleaned = useMemo(
    () => cleanJsonl(report.lines, { dropInvalid, dropDuplicates }),
    [report, dropInvalid, dropDuplicates],
  )
  const keptLines = report.lines.filter(
    (l) =>
      !(dropInvalid && l.errors.length) &&
      !(dropDuplicates && l.duplicateOf !== null),
  ).length

  const visible = useMemo(() => {
    const pick: Record<Filter, (l: LineReport) => boolean> = {
      all: () => true,
      errors: (l) => l.errors.length > 0,
      warnings: (l) => l.warnings.length > 0,
      duplicates: (l) => l.duplicateOf !== null,
    }
    return report.lines.filter(pick[filter])
  }, [report, filter])

  async function onFile(file: File) {
    setFileError('')
    const result = await readTextFile(file, MAX_FILE_BYTES)
    if (!result.ok) {
      setFileError(
        result.reason === 'tooLarge'
          ? j(locale, 'fileTooLarge', { max: mb(MAX_FILE_BYTES) })
          : result.reason === 'binary'
            ? j(locale, 'fileBinary')
            : j(locale, 'fileUnreadable'),
      )
      return
    }
    if (result.text.length > MAX_EDITABLE) {
      setBigFile({ name: file.name, size: file.size, text: result.text })
    } else {
      setBigFile(null)
      setText(result.text)
    }
  }

  const issueText = (issue: Issue) =>
    j(locale, issueKey(issue.code), {
      ...issue.params,
      ...(typeof issue.params?.tokens === 'number'
        ? { tokens: n(issue.params.tokens) }
        : {}),
    })

  const filters: {
    value: Filter
    key: Parameters<typeof j>[1]
    count: number
  }[] = [
    { value: 'all', key: 'filterAll', count: summary.examples },
    { value: 'errors', key: 'filterErrors', count: summary.invalid },
    { value: 'warnings', key: 'filterWarnings', count: summary.warnings },
    { value: 'duplicates', key: 'filterDuplicates', count: summary.duplicates },
  ]

  const roles = Object.entries(summary.roles)

  return (
    <div className="jsonl-validator">
      <div className="stat-row">
        <div>
          <span>{j(locale, 'examples')}</span>
          <strong>{n(summary.examples)}</strong>
          <span>{j(locale, formatKey(summary.dominantFormat))}</span>
        </div>
        <div>
          <span>{j(locale, 'valid')}</span>
          <strong className={summary.invalid ? undefined : 'ok'}>
            {n(summary.valid)}
          </strong>
          <span>{j(locale, 'withErrors', { count: n(summary.invalid) })}</span>
        </div>
        <div>
          <span>{j(locale, 'warnings')}</span>
          <strong>{n(summary.warnings)}</strong>
          <span>{j(locale, 'worthALook')}</span>
        </div>
        <div>
          <span>{j(locale, 'duplicates')}</span>
          <strong>{n(summary.duplicates)}</strong>
          <span>{j(locale, 'sameContent')}</span>
        </div>
        <div>
          <span>{j(locale, 'tokens')}</span>
          <strong>≈ {n(summary.totalTokens)}</strong>
          <span>{j(locale, 'onePass')}</span>
        </div>
        <div>
          <span>{j(locale, 'perExample')}</span>
          <strong>≈ {n(summary.median)}</strong>
          <span>
            {j(locale, 'range', {
              min: n(summary.shortest),
              max: n(summary.longest),
            })}
          </span>
        </div>
      </div>

      <div className="tool-cols">
        <div>
          {bigFile ? (
            <div className="notice">
              <p>
                {j(locale, 'fileLoaded', {
                  name: bigFile.name,
                  size: mb(bigFile.size),
                })}
              </p>
              <button
                type="button"
                className="button-outline small"
                onClick={() => setBigFile(null)}
              >
                {j(locale, 'clear')}
              </button>
            </div>
          ) : (
            <div className="field">
              <label htmlFor={`${id}-input`}>{j(locale, 'input')}</label>
              <textarea
                id={`${id}-input`}
                className="mono"
                dir="ltr"
                rows={14}
                spellCheck={false}
                value={text}
                aria-describedby={`${id}-input-hint`}
                aria-invalid={pasteTooLarge}
                onChange={(e) => setText(e.target.value)}
              />
              <p id={`${id}-input-hint`} className="hint">
                {j(locale, 'inputHint')}
              </p>
            </div>
          )}
          {pasteTooLarge && (
            <p className="error" role="alert">
              {j(locale, 'pasteTooLarge', {
                max: n(MAX_PASTE),
                fileMax: mb(MAX_FILE_BYTES),
              })}
            </p>
          )}
          <div className="tool-bar">
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setBigFile(null)
                setText(JSONL_SAMPLE)
              }}
            >
              {j(locale, 'sample')}
            </button>
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setBigFile(null)
                setText('')
              }}
            >
              {j(locale, 'clear')}
            </button>
          </div>
          <FileDrop
            locale={locale}
            accept=".jsonl,.ndjson,.json,.txt,application/jsonl,application/x-ndjson,application/json,text/plain"
            label={j(locale, 'chooseFile')}
            onFile={onFile}
          />
          {fileError && (
            <p className="error" role="alert">
              {fileError}
            </p>
          )}

          <div className="field jsonl-validator-limit">
            <label htmlFor={`${id}-limit`}>{j(locale, 'contextLimit')}</label>
            <input
              id={`${id}-limit`}
              type="number"
              min={1000}
              step={1000}
              dir="ltr"
              value={limitInput}
              aria-describedby={`${id}-limit-hint`}
              onChange={(e) => setLimitInput(e.target.value)}
            />
            <p id={`${id}-limit-hint`} className="hint">
              {j(locale, 'contextHint')}
            </p>
          </div>

          <fieldset className="field">
            <legend>{j(locale, 'dropLegend')}</legend>
            <label className="check">
              <input
                type="checkbox"
                checked={dropInvalid}
                onChange={(e) => setDropInvalid(e.target.checked)}
              />
              {j(locale, 'dropInvalid')}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={dropDuplicates}
                onChange={(e) => setDropDuplicates(e.target.checked)}
              />
              {j(locale, 'dropDuplicates')}
            </label>
            <p className="hint">
              {j(locale, 'kept', {
                kept: n(keptLines),
                total: n(summary.examples),
              })}
            </p>
          </fieldset>
          <div className="actions">
            <button
              type="button"
              className="button"
              disabled={!cleaned}
              onClick={() =>
                downloadBlob(
                  new Blob([cleaned], { type: 'application/x-ndjson' }),
                  'training-clean.jsonl',
                )
              }
            >
              {j(locale, 'downloadCleaned')}
            </button>
            <CopyButton
              text={cleaned}
              locale={locale}
              label={j(locale, 'copyCleaned')}
              disabled={!cleaned}
            />
          </div>
        </div>

        <section aria-labelledby={`${id}-findings`}>
          <h2 id={`${id}-findings`}>{j(locale, 'lineByLine')}</h2>
          <p className="status" aria-live="polite">
            {stale
              ? j(locale, 'checking')
              : !summary.examples
                ? j(locale, 'empty')
                : summary.invalid === 0
                  ? j(locale, 'noErrors')
                  : summary.invalid === 1
                    ? j(locale, 'failOne')
                    : j(locale, 'failMany', { count: n(summary.invalid) })}
          </p>

          <fieldset className="jsonl-validator-chips">
            <legend>{j(locale, 'show')}</legend>
            <ul className="chip-list">
              {filters.map((f) => (
                <li key={f.value}>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={filter === f.value}
                    onClick={() => setFilter(f.value)}
                  >
                    {j(locale, f.key, { count: n(f.count) })}
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>

          {roles.length > 0 && (
            <p className="hint">
              {j(locale, 'roles')}:{' '}
              <span dir="ltr">
                {roles
                  .map(([role, count]) => `${role} ${n(count)}`)
                  .join(' · ')}
              </span>
            </p>
          )}

          {visible.length === 0 ? (
            <p className="status">{j(locale, 'nothingHere')}</p>
          ) : (
            <ul className="issue-list jsonl-validator-lines">
              {visible.slice(0, MAX_SHOWN).map((line) => (
                <li
                  key={line.number}
                  className={
                    line.errors.length
                      ? 'bad'
                      : line.warnings.length
                        ? 'warn'
                        : undefined
                  }
                >
                  <strong>{j(locale, 'line', { number: line.number })}</strong>{' '}
                  <span className="hint">
                    {j(locale, 'lineMeta', {
                      format: j(locale, formatKey(line.format)),
                      tokens: n(line.tokens),
                    })}
                  </span>
                  {line.errors.map((issue, i) => (
                    <p key={`e${i}`} className="bad">
                      {j(locale, 'errorPrefix')} {issueText(issue)}
                    </p>
                  ))}
                  {line.warnings.map((issue, i) => (
                    <p key={`w${i}`}>
                      {j(locale, 'warningPrefix')} {issueText(issue)}
                    </p>
                  ))}
                  {!line.errors.length && !line.warnings.length && (
                    <p className="ok">
                      {j(locale, 'okLine')}{' '}
                      <code dir="ltr" className="jsonl-validator-raw">
                        {line.raw.slice(0, 120)}
                      </code>
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {visible.length > MAX_SHOWN && (
            <p className="hint">
              {j(locale, 'shownFirst', {
                shown: n(MAX_SHOWN),
                total: n(visible.length),
              })}
            </p>
          )}
          <p className="hint">{j(locale, 'estimateNote')}</p>
        </section>
      </div>
    </div>
  )
}
