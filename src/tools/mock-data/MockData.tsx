import { useId, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, Segmented } from '../kit.tsx'
import {
  COUNTRIES,
  DEFAULT_FIELDS,
  EXTENSIONS,
  FIELDS,
  formatRows,
  generateRows,
  identifier,
  MAX_ROWS,
  MAX_SEED,
  randomSeed,
  toBlob,
  type Country,
  type FieldGroup,
  type Format,
  type Script,
} from './fakeData.ts'
import { fieldLabel, groupLabel, m } from './strings.ts'

const GROUPS: readonly FieldGroup[] = [
  'identity',
  'contact',
  'address',
  'work',
  'commerce',
  'time',
  'other',
]
const FORMATS: readonly { value: Format; label: string }[] = [
  { value: 'json', label: 'JSON' },
  { value: 'ndjson', label: 'NDJSON' },
  { value: 'csv', label: 'CSV' },
  { value: 'sql', label: 'SQL' },
  { value: 'ts', label: 'TypeScript' },
]
const PREVIEW_ROWS = 8
const OUTPUT_ROWS = 20

function parseCount(text: string): number | null {
  if (!/^\d{1,6}$/.test(text.trim())) return null
  const n = Number(text)
  return n >= 1 && n <= MAX_ROWS ? n : null
}

export default function MockData({ locale }: { locale: Locale }) {
  const id = useId()
  const [fields, setFields] = useState<string[]>([...DEFAULT_FIELDS])
  const [countText, setCountText] = useState('25')
  const [script, setScript] = useState<Script>('ar')
  const [countryId, setCountryId] = useState<Country['id']>('sy')
  const [seed, setSeed] = useState('frugal')
  const [table, setTable] = useState('users')
  const [format, setFormat] = useState<Format>('json')

  const count = parseCount(countText)
  // Rows come from one ordered random stream, so a short prefix is enough to
  // preview; the full set is generated only when copying or downloading.
  const total = count ?? 0
  const shown = generateRows({
    fields,
    script,
    countryId,
    seed,
    count: Math.min(total, OUTPUT_ROWS),
  })
  const preview = shown.slice(0, PREVIEW_ROWS)
  const outputPreview = formatRows(format, shown, fields, table)
  const ready = count !== null && fields.length > 0

  const fullOutput = () =>
    formatRows(
      format,
      generateRows({ fields, script, countryId, seed, count: total }),
      fields,
      table,
    )

  function toggle(field: string) {
    setFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    )
  }

  function download() {
    const base = identifier(table, 'data')
    downloadBlob(toBlob(format, fullOutput()), `${base}.${EXTENSIONS[format]}`)
  }

  const formatName = FORMATS.find((f) => f.value === format)!.label

  return (
    <div className="tool-cols">
      <div>
        <h2 className="h3">{m(locale, 'settings')}</h2>
        <div className="field">
          <label htmlFor={`${id}-rows`}>{m(locale, 'rows')}</label>
          <input
            id={`${id}-rows`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_ROWS}
            dir="ltr"
            value={countText}
            aria-invalid={count === null}
            aria-describedby={`${id}-rows-hint ${id}-rows-err`}
            onChange={(e) => setCountText(e.target.value)}
          />
          <p id={`${id}-rows-hint`} className="hint">
            {m(locale, 'rowsHint', { max: MAX_ROWS.toLocaleString('en') })}
          </p>
          <div id={`${id}-rows-err`} aria-live="polite">
            {count === null && (
              <p className="error" role="alert">
                {m(locale, 'rowsError', { max: MAX_ROWS.toLocaleString('en') })}
              </p>
            )}
          </div>
        </div>

        <div className="field">
          <label htmlFor={`${id}-country`}>{m(locale, 'country')}</label>
          <select
            id={`${id}-country`}
            value={countryId}
            aria-describedby={`${id}-country-hint`}
            onChange={(e) => setCountryId(e.target.value as Country['id'])}
          >
            {COUNTRIES.map((x) => (
              <option key={x.id} value={x.id}>
                {locale === 'ar' ? x.name[0] : x.name[1]} ({x.dial})
              </option>
            ))}
          </select>
          <p id={`${id}-country-hint`} className="hint">
            {m(locale, 'countryHint')}
          </p>
        </div>

        <Segmented
          legend={m(locale, 'script')}
          options={[
            { value: 'ar', label: m(locale, 'scriptAr') },
            { value: 'en', label: m(locale, 'scriptEn') },
          ]}
          value={script}
          onChange={setScript}
        />

        <div className="field">
          <label htmlFor={`${id}-seed`}>{m(locale, 'seed')}</label>
          <div className="tool-bar">
            <input
              id={`${id}-seed`}
              className="grow mono"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              maxLength={MAX_SEED}
              value={seed}
              aria-describedby={`${id}-seed-hint`}
              onChange={(e) => setSeed(e.target.value)}
            />
            <button
              type="button"
              className="button-outline small"
              onClick={() => setSeed(randomSeed())}
            >
              {m(locale, 'newSeed')}
            </button>
          </div>
          <p id={`${id}-seed-hint`} className="hint">
            {m(locale, 'seedHint')}
          </p>
        </div>

        <div className="field">
          <label htmlFor={`${id}-table`}>{m(locale, 'table')}</label>
          <input
            id={`${id}-table`}
            className="mono"
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            maxLength={64}
            value={table}
            aria-describedby={`${id}-table-hint`}
            onChange={(e) => setTable(e.target.value)}
          />
          <p id={`${id}-table-hint`} className="hint">
            {m(locale, 'tableHint')}
          </p>
        </div>

        <h2 className="h3" id={`${id}-cols`}>
          {m(locale, 'columns')}
        </h2>
        <p className="hint" aria-live="polite">
          {fields.length
            ? m(locale, 'columnsHint', { count: fields.length })
            : m(locale, 'noColumns')}
        </p>
        {fields.length > 0 && (
          <ol className="chip-list" aria-labelledby={`${id}-cols`}>
            {fields.map((f) => (
              <li key={f} className="tag">
                {fieldLabel(locale, f)}{' '}
                <button
                  type="button"
                  className="mock-data-remove"
                  aria-label={m(locale, 'removeColumn', {
                    column: fieldLabel(locale, f),
                  })}
                  onClick={() => toggle(f)}
                >
                  ×
                </button>
              </li>
            ))}
          </ol>
        )}
        {GROUPS.map((g) => (
          <fieldset key={g} className="mock-data-group">
            <legend>{groupLabel(locale, g)}</legend>
            <ul className="chip-list">
              {FIELDS.filter((f) => f.group === g).map((f) => (
                <li key={f.id}>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={fields.includes(f.id)}
                    onClick={() => toggle(f.id)}
                  >
                    {fieldLabel(locale, f.id)}
                  </button>
                </li>
              ))}
            </ul>
          </fieldset>
        ))}
      </div>

      <div>
        <h2 className="h3">{m(locale, 'preview')}</h2>
        {ready && (
          <div className="table-wrap">
            <table className="table">
              <caption className="hint">
                {m(locale, 'previewCaption', {
                  shown: preview.length,
                  total: total.toLocaleString('en'),
                })}
              </caption>
              <thead>
                <tr>
                  {fields.map((f) => (
                    <th key={f} scope="col">
                      {fieldLabel(locale, f)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((row, i) => (
                  <tr key={i}>
                    {fields.map((f) => (
                      <td key={f} dir="auto">
                        {String(row[f] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="h3">{m(locale, 'output')}</h2>
        <Segmented
          legend={m(locale, 'format')}
          options={FORMATS}
          value={format}
          onChange={setFormat}
        />
        <div className="tool-bar">
          <CopyButton
            text={fullOutput}
            locale={locale}
            label={m(locale, 'copyLabel', { format: formatName })}
            disabled={!ready}
          />
          <button
            type="button"
            className="button small"
            disabled={!ready}
            onClick={download}
          >
            {m(locale, 'download', { ext: EXTENSIONS[format] })}
          </button>
        </div>
        {ready && (
          <>
            <p className="hint">
              {total > shown.length
                ? m(locale, 'outputNote', {
                    shown: shown.length,
                    total: total.toLocaleString('en'),
                  })
                : m(locale, 'outputAll', { total })}
              {format === 'csv' && ` ${m(locale, 'csvNote')}`}
            </p>
            <textarea
              className="mono"
              dir="ltr"
              readOnly
              spellCheck={false}
              rows={14}
              aria-label={m(locale, 'outputLabel', { format: formatName })}
              value={outputPreview}
            />
          </>
        )}
      </div>
    </div>
  )
}
