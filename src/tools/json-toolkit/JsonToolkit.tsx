import { useDeferredValue, useId, useMemo, useState } from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import {
  changeLine,
  diffJson,
  escapeForString,
  formatJson,
  jsonStats,
  minifyJson,
  parseJson,
  sortKeys,
  toCsv,
  toTypeScript,
  toYaml,
  type ParseError,
  type ParseResult,
} from './jsonTools.ts'
import { errorKey, j, type JsonKey } from './strings.ts'

const MAX_CHARS = 5 * 1024 * 1024
const MAX_FILE_BYTES = 5 * 1024 * 1024
const SHOWN_CHARS = 200_000
const SHOWN_CHANGES = 1000

const SAMPLE_A = `{
  "order": { "id": 4821, "status": "shipped", "total": 249.9, "currency": "SAR" },
  "customer": { "name": "ريم الحلبي", "email": "reem@example.com", "vip": true },
  "items": [
    { "sku": "KB-01", "title": "لوحة مفاتيح ميكانيكية", "qty": 1, "price": 199.9 },
    { "sku": "MS-04", "title": "فأرة لاسلكية", "qty": 2, "price": 25, "gift": true }
  ],
  "shippedAt": "2026-09-18T09:12:00Z",
  "note": null
}`

const SAMPLE_B = `{
  "order": { "id": 4821, "status": "delivered", "total": 249.9, "currency": "SAR" },
  "customer": { "name": "ريم الحلبي", "email": "reem@example.com", "vip": false },
  "items": [
    { "sku": "KB-01", "title": "لوحة مفاتيح ميكانيكية", "qty": 1, "price": 199.9 },
    { "sku": "MS-04", "title": "فأرة لاسلكية", "qty": 2, "price": 25, "gift": true },
    { "sku": "CB-09", "title": "كابل شحن", "qty": 1, "price": 15 }
  ],
  "deliveredAt": "2026-09-20T14:02:00Z",
  "note": null
}`

type View =
  | 'formatted'
  | 'minified'
  | 'sorted'
  | 'types'
  | 'csv'
  | 'yaml'
  | 'escaped'
  | 'compare'
type Indent = '2' | '4' | 'tab'
type Delimiter = ',' | ';' | 'tab'

const VIEWS: readonly {
  value: View
  key: JsonKey
  ext: string
  mime: string
}[] = [
  {
    value: 'formatted',
    key: 'vFormatted',
    ext: 'json',
    mime: 'application/json',
  },
  {
    value: 'minified',
    key: 'vMinified',
    ext: 'json',
    mime: 'application/json',
  },
  { value: 'sorted', key: 'vSorted', ext: 'json', mime: 'application/json' },
  { value: 'types', key: 'vTypes', ext: 'ts', mime: 'text/plain' },
  { value: 'csv', key: 'vCsv', ext: 'csv', mime: 'text/csv' },
  { value: 'yaml', key: 'vYaml', ext: 'yaml', mime: 'text/yaml' },
  { value: 'escaped', key: 'vEscaped', ext: 'txt', mime: 'text/plain' },
  { value: 'compare', key: 'vCompare', ext: 'txt', mime: 'text/plain' },
]

const parseBounded = (text: string): ParseResult | 'tooLarge' =>
  text.length > MAX_CHARS ? 'tooLarge' : parseJson(text)

function ErrorBox({
  locale,
  error,
  prefixB,
}: {
  locale: Locale
  error: ParseError
  prefixB?: boolean
}) {
  const message = j(locale, errorKey(error.code))
  return (
    <div role="alert">
      <p className="error">
        {prefixB ? j(locale, 'docB', { message }) : message}
        {error.line !== null && (
          <>
            {' '}
            <strong>
              {j(locale, 'errorAt', {
                line: error.line,
                column: error.column ?? 0,
              })}
            </strong>
          </>
        )}
      </p>
      {error.excerpt !== null && error.caret !== null && (
        <pre
          className="code-out"
          aria-label={j(locale, 'errorExcerpt')}
          dir="ltr"
        >
          {error.excerpt}
          {'\n'}
          {' '.repeat(error.caret - 1)}^
        </pre>
      )}
    </div>
  )
}

export default function JsonToolkit({ locale }: { locale: Locale }) {
  const id = useId()
  const nf = new Intl.NumberFormat(locale)
  const [text, setText] = useState(SAMPLE_A)
  const [other, setOther] = useState(SAMPLE_B)
  const [view, setView] = useState<View>('formatted')
  const [indent, setIndent] = useState<Indent>('2')
  const [delimiter, setDelimiter] = useState<Delimiter>(',')
  const [rootName, setRootName] = useState('Order')
  const [fileError, setFileError] = useState('')

  const deferredText = useDeferredValue(text)
  const deferredOther = useDeferredValue(other)
  const comparing = view === 'compare'

  const parsed = useMemo(() => parseBounded(deferredText), [deferredText])
  const parsedOther = useMemo(
    () => (comparing ? parseBounded(deferredOther) : null),
    [comparing, deferredOther],
  )
  const ok = parsed !== 'tooLarge' && parsed.ok ? parsed : null
  const okOther =
    parsedOther && parsedOther !== 'tooLarge' && parsedOther.ok
      ? parsedOther
      : null

  const stats = useMemo(() => (ok ? jsonStats(ok.value) : null), [ok])
  const bytes = useMemo(
    () => new TextEncoder().encode(deferredText).length,
    [deferredText],
  )

  const changes = useMemo(
    () =>
      comparing && ok && okOther ? diffJson(ok.value, okOther.value) : null,
    [comparing, ok, okOther],
  )

  const output = useMemo(() => {
    if (!ok) return ''
    const value = ok.value
    const ind = indent === 'tab' ? '\t' : Number(indent)
    switch (view) {
      case 'formatted':
        return formatJson(value, ind)
      case 'minified':
        return minifyJson(value)
      case 'sorted':
        return formatJson(sortKeys(value), ind)
      case 'types':
        return toTypeScript(value, rootName.trim() || 'Root')
      case 'csv':
        return toCsv(value, delimiter === 'tab' ? '\t' : delimiter)
      case 'yaml':
        return toYaml(value)
      case 'escaped':
        return escapeForString(minifyJson(value))
      case 'compare':
        return changes
          ? changes.map((c) => changeLine(c, '(root)')).join('\n')
          : ''
    }
  }, [ok, view, indent, rootName, delimiter, changes])

  async function readFile(file: File, set: (text: string) => void) {
    setFileError('')
    if (file.size > MAX_FILE_BYTES) {
      setFileError(
        j(locale, 'fileTooLarge', { size: formatBytes(locale, file.size) }),
      )
      return
    }
    try {
      set(await file.text())
    } catch {
      setFileError(j(locale, 'fileUnreadable'))
    }
  }

  const viewMeta = VIEWS.find((v) => v.value === view)!
  const shown =
    output.length > SHOWN_CHARS ? output.slice(0, SHOWN_CHARS) : output

  return (
    <div className="tool-cols">
      <div>
        <div className="field">
          <label htmlFor={`${id}-a`}>
            {j(locale, comparing ? 'inputA' : 'input')}
          </label>
          <textarea
            id={`${id}-a`}
            className="mono"
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            value={text}
            aria-describedby={`${id}-hint ${id}-status`}
            aria-invalid={!ok}
            onChange={(e) => setText(e.target.value)}
          />
          <p id={`${id}-hint`} className="hint">
            {j(locale, 'inputHint')}
          </p>
        </div>
        <div className="tool-bar">
          <button
            type="button"
            className="button-outline small"
            onClick={() => setText(SAMPLE_A)}
          >
            {j(locale, 'sample')}
          </button>
          <button
            type="button"
            className="button-outline small"
            onClick={() => setText('')}
          >
            {j(locale, 'clear')}
          </button>
        </div>
        <FileDrop
          locale={locale}
          accept=".json,application/json,.txt,text/plain"
          label={j(locale, 'openFile')}
          onFile={(f) => void readFile(f, setText)}
        />
        {fileError && (
          <p className="error" role="alert">
            {fileError}
          </p>
        )}

        <div id={`${id}-status`} aria-live="polite">
          {parsed === 'tooLarge' ? (
            <p className="error" role="alert">
              {j(locale, 'tooLarge', {
                size: formatBytes(locale, text.length),
              })}
            </p>
          ) : parsed.ok ? (
            <p className="ok">
              <strong>{j(locale, 'valid')}</strong>
              {stats &&
                ` · ${j(locale, 'validDetail', {
                  nodes: nf.format(stats.nodes),
                  depth: nf.format(stats.depth),
                })}`}
            </p>
          ) : (
            <ErrorBox locale={locale} error={parsed.error} />
          )}
        </div>

        {stats && (
          <div className="stat-row">
            <div>
              <strong>{formatBytes(locale, bytes)}</strong>
              <span>{j(locale, 'size')}</span>
            </div>
            <div>
              <strong>{nf.format(stats.keys)}</strong>
              <span>{j(locale, 'keys')}</span>
            </div>
            <div>
              <strong>{nf.format(stats.objects)}</strong>
              <span>{j(locale, 'objects')}</span>
            </div>
            <div>
              <strong>{nf.format(stats.arrays)}</strong>
              <span>{j(locale, 'arrays')}</span>
            </div>
            <div>
              <strong>{nf.format(stats.depth)}</strong>
              <span>{j(locale, 'depth')}</span>
            </div>
          </div>
        )}

        {comparing && (
          <>
            <div className="field">
              <label htmlFor={`${id}-b`}>{j(locale, 'inputB')}</label>
              <textarea
                id={`${id}-b`}
                className="mono"
                dir="ltr"
                spellCheck={false}
                autoComplete="off"
                value={other}
                aria-describedby={`${id}-status-b`}
                aria-invalid={!okOther}
                onChange={(e) => setOther(e.target.value)}
              />
            </div>
            <div className="tool-bar">
              <button
                type="button"
                className="button-outline small"
                onClick={() => setOther(SAMPLE_B)}
              >
                {j(locale, 'sample')}
              </button>
              <button
                type="button"
                className="button-outline small"
                onClick={() => setOther('')}
              >
                {j(locale, 'clear')}
              </button>
            </div>
            <FileDrop
              locale={locale}
              accept=".json,application/json,.txt,text/plain"
              label={j(locale, 'openFileB')}
              onFile={(f) => void readFile(f, setOther)}
            />
            <div id={`${id}-status-b`} aria-live="polite">
              {parsedOther === 'tooLarge' ? (
                <p className="error" role="alert">
                  {j(locale, 'tooLarge', {
                    size: formatBytes(locale, other.length),
                  })}
                </p>
              ) : (
                parsedOther &&
                !parsedOther.ok && (
                  <ErrorBox locale={locale} error={parsedOther.error} prefixB />
                )
              )}
            </div>
          </>
        )}
      </div>

      <div>
        <Segmented
          legend={j(locale, 'view')}
          options={VIEWS.map((v) => ({
            value: v.value,
            label: j(locale, v.key),
          }))}
          value={view}
          onChange={setView}
        />

        <div className="tool-bar">
          {(view === 'formatted' || view === 'sorted') && (
            <Segmented
              legend={j(locale, 'indent')}
              options={[
                { value: '2', label: j(locale, 'indent2') },
                { value: '4', label: j(locale, 'indent4') },
                { value: 'tab', label: j(locale, 'indentTab') },
              ]}
              value={indent}
              onChange={setIndent}
            />
          )}
          {view === 'csv' && (
            <Segmented
              legend={j(locale, 'delimiter')}
              options={[
                { value: ',', label: j(locale, 'dComma') },
                { value: ';', label: j(locale, 'dSemicolon') },
                { value: 'tab', label: j(locale, 'dTab') },
              ]}
              value={delimiter}
              onChange={setDelimiter}
            />
          )}
          {view === 'types' && (
            <div className="field">
              <label htmlFor={`${id}-root`}>{j(locale, 'rootName')}</label>
              <input
                id={`${id}-root`}
                dir="ltr"
                spellCheck={false}
                autoComplete="off"
                value={rootName}
                maxLength={60}
                onChange={(e) => setRootName(e.target.value)}
              />
            </div>
          )}
        </div>

        {view === 'csv' && ok && !Array.isArray(ok.value) && (
          <p className="notice">{j(locale, 'csvSingle')}</p>
        )}

        <div aria-live="polite">
          {!ok ? (
            <p className="status">{j(locale, 'fixFirst')}</p>
          ) : comparing ? (
            !okOther ? (
              <p className="status">{j(locale, 'fixFirst')}</p>
            ) : changes && changes.length === 0 ? (
              <p className="ok">{j(locale, 'identical')}</p>
            ) : (
              changes && (
                <p className="status">
                  {changes.length === 1
                    ? j(locale, 'oneDifference')
                    : j(locale, 'differences', {
                        count: nf.format(changes.length),
                      })}
                </p>
              )
            )
          ) : (
            output.length > SHOWN_CHARS && (
              <p className="notice">
                {j(locale, 'truncated', {
                  shown: nf.format(SHOWN_CHARS),
                  total: nf.format(output.length),
                })}
              </p>
            )
          )}
        </div>

        {comparing
          ? changes &&
            changes.length > 0 && (
              <>
                <pre
                  className="code-out"
                  dir="ltr"
                  aria-label={j(locale, 'changes')}
                >
                  {changes.slice(0, SHOWN_CHANGES).map((c, i) => (
                    <span
                      key={i}
                      className={
                        c.type === 'added'
                          ? 'diff-line add'
                          : c.type === 'removed'
                            ? 'diff-line del'
                            : 'diff-line'
                      }
                    >
                      {changeLine(c, j(locale, 'root'))}
                    </span>
                  ))}
                </pre>
                {changes.length > SHOWN_CHANGES && (
                  <p className="hint">
                    {j(locale, 'changesShown', {
                      shown: nf.format(SHOWN_CHANGES),
                      total: nf.format(changes.length),
                    })}
                  </p>
                )}
              </>
            )
          : ok && (
              <pre
                className="code-out"
                dir="ltr"
                aria-label={j(locale, 'outputLabel')}
              >
                {shown}
              </pre>
            )}

        {output && (
          <div className="tool-bar">
            <CopyButton
              locale={locale}
              text={output}
              label={j(locale, 'copyOutput')}
            />
            <button
              type="button"
              className="button small"
              onClick={() =>
                downloadBlob(
                  new Blob([output], {
                    type: `${viewMeta.mime};charset=utf-8`,
                  }),
                  `${view === 'compare' ? 'differences' : (rootName.trim() || 'data').replace(/[^\w-]+/g, '_').toLowerCase()}.${viewMeta.ext}`,
                )
              }
            >
              {j(locale, 'download')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
