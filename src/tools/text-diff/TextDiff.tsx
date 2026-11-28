import {
  useDeferredValue,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import {
  diffText,
  normaliseJson,
  splitLines,
  toUnified,
  type DiffOptions,
  type DiffResult,
  type Row,
  type WordPart,
} from './diff.ts'
import { d, SAMPLE_LEFT, SAMPLE_RIGHT, type DiffKey } from './strings.ts'

const MAX_FILE_BYTES = 2 * 1024 * 1024
const SHOWN_ROWS = 4000

type Mode = 'text' | 'json'
type View = 'inline' | 'unified'
type Computed = { jsonError: DiffKey[] } | { result: DiffResult; patch: string }

function Words({ parts, side }: { parts: WordPart[]; side: 'del' | 'add' }) {
  return (
    <>
      {parts
        .filter((p) => p.type === 'eq' || p.type === side)
        .map((p, i) =>
          p.type === 'eq' ? (
            <span key={i}>{p.text}</span>
          ) : (
            <mark key={i} className="hit">
              {p.text}
            </mark>
          ),
        )}
    </>
  )
}

function Line({
  kind,
  n,
  children,
}: {
  kind: 'eq' | 'del' | 'add'
  n: number
  children: ReactNode
}) {
  return (
    <span
      className={
        kind === 'del'
          ? 'diff-line del'
          : kind === 'add'
            ? 'diff-line add'
            : 'diff-line'
      }
    >
      <span className="text-diff-num">{n}</span>
      <span className="text-diff-sign">
        {kind === 'del' ? '−' : kind === 'add' ? '+' : ' '}
      </span>
      <span dir="auto">{children}</span>
    </span>
  )
}

function RowView({ row }: { row: Row }) {
  switch (row.type) {
    case 'equal':
      return (
        <Line kind="eq" n={row.l}>
          {row.left}
        </Line>
      )
    case 'removed':
      return (
        <Line kind="del" n={row.l}>
          {row.text}
        </Line>
      )
    case 'added':
      return (
        <Line kind="add" n={row.r}>
          {row.text}
        </Line>
      )
    case 'changed':
      return (
        <>
          <Line kind="del" n={row.l}>
            <Words parts={row.words} side="del" />
          </Line>
          <Line kind="add" n={row.r}>
            <Words parts={row.words} side="add" />
          </Line>
        </>
      )
  }
}

export default function TextDiff({ locale }: { locale: Locale }) {
  const id = useId()
  const nf = new Intl.NumberFormat(locale)
  const [left, setLeft] = useState(SAMPLE_LEFT)
  const [right, setRight] = useState(SAMPLE_RIGHT)
  const [mode, setMode] = useState<Mode>('text')
  const [view, setView] = useState<View>('inline')
  const [options, setOptions] = useState<Required<DiffOptions>>({
    ignoreCase: false,
    ignoreWhitespace: false,
    ignoreBlankLines: false,
  })
  const [onlyChanges, setOnlyChanges] = useState(false)
  const [fileError, setFileError] = useState('')

  const deferredLeft = useDeferredValue(left)
  const deferredRight = useDeferredValue(right)

  const computed = useMemo((): Computed => {
    let a = deferredLeft
    let b = deferredRight
    if (mode === 'json') {
      const na = normaliseJson(a)
      const nb = normaliseJson(b)
      if (na === null || nb === null)
        return {
          jsonError: [
            ...(na === null ? (['jsonInvalidBefore'] as const) : []),
            ...(nb === null ? (['jsonInvalidAfter'] as const) : []),
          ],
        }
      a = na
      b = nb
    }
    const result = diffText(a, b, options)
    return {
      result,
      patch: result.ok ? toUnified(result.rows) : '',
    }
  }, [deferredLeft, deferredRight, mode, options])

  const result = 'result' in computed ? computed.result : null
  const patch = 'patch' in computed ? computed.patch : ''
  const patchLines = useMemo(() => (patch ? patch.split('\n') : []), [patch])
  const rows = result?.ok
    ? onlyChanges
      ? result.rows.filter((r) => r.type !== 'equal')
      : result.rows
    : []

  async function readFile(file: File, set: (text: string) => void) {
    setFileError('')
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        d(locale, 'fileTooLarge', { size: formatBytes(locale, file.size) }),
      )
      return
    }
    try {
      set(await file.text())
    } catch {
      setFileError(d(locale, 'fileUnreadable'))
    }
  }

  const toggle = (key: keyof DiffOptions) =>
    setOptions((o) => ({ ...o, [key]: !o[key] }))

  const side = (which: 'before' | 'after') => {
    const value = which === 'before' ? left : right
    const set = which === 'before' ? setLeft : setRight
    const sample = which === 'before' ? SAMPLE_LEFT : SAMPLE_RIGHT
    return (
      <div>
        <div className="field">
          <label htmlFor={`${id}-${which}`}>{d(locale, which)}</label>
          <textarea
            id={`${id}-${which}`}
            className="mono"
            dir="auto"
            spellCheck={false}
            autoComplete="off"
            value={value}
            aria-describedby={`${id}-${which}-count`}
            onChange={(e) => set(e.target.value)}
          />
          <p id={`${id}-${which}-count`} className="hint">
            {d(locale, 'lineCount', {
              count: nf.format(value ? splitLines(value).length : 0),
            })}
          </p>
        </div>
        <div className="tool-bar">
          <button
            type="button"
            className="button-outline small"
            onClick={() => set(sample)}
          >
            {d(locale, 'sample')}
          </button>
          <button
            type="button"
            className="button-outline small"
            onClick={() => set('')}
          >
            {d(locale, 'clear')}
          </button>
        </div>
        <FileDrop
          locale={locale}
          accept=".txt,.json,.md,.csv,.yaml,.yml,.xml,.html,.css,.js,.ts,.diff,text/*,application/json"
          label={d(locale, which === 'before' ? 'openBefore' : 'openAfter')}
          onFile={(f) => void readFile(f, set)}
        />
      </div>
    )
  }

  const optionBoxes: { key: keyof DiffOptions; label: DiffKey }[] = [
    { key: 'ignoreCase', label: 'ignoreCase' },
    { key: 'ignoreWhitespace', label: 'ignoreWhitespace' },
    { key: 'ignoreBlankLines', label: 'ignoreBlankLines' },
  ]

  return (
    <div>
      <div className="tool-cols">
        {side('before')}
        {side('after')}
      </div>
      {fileError && (
        <p className="error" role="alert">
          {fileError}
        </p>
      )}

      <div className="tool-bar">
        <Segmented
          legend={d(locale, 'mode')}
          options={[
            { value: 'text', label: d(locale, 'modeText') },
            { value: 'json', label: d(locale, 'modeJson') },
          ]}
          value={mode}
          onChange={setMode}
        />
        <Segmented
          legend={d(locale, 'view')}
          options={[
            { value: 'inline', label: d(locale, 'viewInline') },
            { value: 'unified', label: d(locale, 'viewUnified') },
          ]}
          value={view}
          onChange={setView}
        />
        <button
          type="button"
          className="button-outline small"
          onClick={() => {
            setLeft(right)
            setRight(left)
          }}
        >
          {d(locale, 'swap')}
        </button>
      </div>
      {mode === 'json' && <p className="hint">{d(locale, 'jsonHint')}</p>}

      <fieldset className="text-diff-options">
        <legend>{d(locale, 'options')}</legend>
        {optionBoxes.map((o) => (
          <label key={o.key} className="check">
            <input
              type="checkbox"
              checked={options[o.key]}
              onChange={() => toggle(o.key)}
            />
            <span>{d(locale, o.label)}</span>
          </label>
        ))}
        <label className="check">
          <input
            type="checkbox"
            checked={onlyChanges}
            onChange={() => setOnlyChanges((v) => !v)}
          />
          <span>{d(locale, 'onlyChanges')}</span>
        </label>
      </fieldset>

      <div aria-live="polite">
        {'jsonError' in computed ? (
          <div role="alert">
            {computed.jsonError.map((k) => (
              <p key={k} className="error">
                {d(locale, k)}
              </p>
            ))}
          </div>
        ) : result && !result.ok ? (
          <p className="error" role="alert">
            {d(locale, result.error)}
          </p>
        ) : result?.ok && result.identical ? (
          <p className="ok">{d(locale, 'identical')}</p>
        ) : (
          result?.ok && (
            <p className="status">
              {d(locale, 'summary', {
                changed: nf.format(result.summary.changed),
                added: nf.format(result.summary.added),
                removed: nf.format(result.summary.removed),
              })}
            </p>
          )
        )}
      </div>

      {result?.ok && (
        <>
          <div className="stat-row">
            {(
              [
                ['changed', result.summary.changed],
                ['added', result.summary.added],
                ['removed', result.summary.removed],
                ['unchanged', result.summary.unchanged],
              ] as const
            ).map(([key, n]) => (
              <div key={key}>
                <strong>{nf.format(n)}</strong>
                <span>{d(locale, key)}</span>
              </div>
            ))}
          </div>

          {view === 'inline' ? (
            rows.length ? (
              <>
                <pre
                  className="code-out wrap text-diff-out"
                  aria-label={d(locale, 'changesLabel')}
                >
                  {rows.slice(0, SHOWN_ROWS).map((row, i) => (
                    <RowView key={i} row={row} />
                  ))}
                </pre>
                {rows.length > SHOWN_ROWS && (
                  <p className="hint">
                    {d(locale, 'rowsCut', {
                      shown: nf.format(SHOWN_ROWS),
                      total: nf.format(rows.length),
                    })}
                  </p>
                )}
              </>
            ) : (
              <p className="status">{d(locale, 'noChangesToShow')}</p>
            )
          ) : patch ? (
            <pre
              className="code-out"
              dir="ltr"
              aria-label={d(locale, 'patchLabel')}
            >
              {patchLines.slice(0, SHOWN_ROWS).map((line, i) => (
                <span
                  key={i}
                  className={
                    line.startsWith('+') && !line.startsWith('+++')
                      ? 'diff-line add'
                      : line.startsWith('-') && !line.startsWith('---')
                        ? 'diff-line del'
                        : 'diff-line'
                  }
                >
                  {line || ' '}
                </span>
              ))}
            </pre>
          ) : (
            <p className="status">{d(locale, 'noChangesToShow')}</p>
          )}
          {view === 'unified' && patchLines.length > SHOWN_ROWS && (
            <p className="hint">
              {d(locale, 'rowsCut', {
                shown: nf.format(SHOWN_ROWS),
                total: nf.format(patchLines.length),
              })}
            </p>
          )}

          <div className="tool-bar">
            <CopyButton
              locale={locale}
              text={patch}
              label={d(locale, 'copyPatch')}
              disabled={!patch}
            />
            <button
              type="button"
              className="button small"
              disabled={!patch}
              onClick={() =>
                downloadBlob(
                  new Blob([`${patch}\n`], {
                    type: 'text/x-diff;charset=utf-8',
                  }),
                  'changes.diff',
                )
              }
            >
              {d(locale, 'download')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
