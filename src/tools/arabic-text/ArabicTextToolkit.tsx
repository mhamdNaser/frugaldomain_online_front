import { useDeferredValue, useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop } from '../kit.tsx'
import { readTextFile } from '../jsonl-validator/textFile.ts'
import { estimateTokens, formatNumber } from '../jsonl-validator/tokens.ts'
import {
  activePreset,
  analyseArabic,
  ARABIC_SAMPLE,
  findInvisible,
  GROUPS,
  normaliseArabic,
  OPERATIONS,
  presetOptions,
  PRESETS,
  revealInvisible,
  toggleOption,
  type Group,
  type Options,
  type PresetId,
} from './arabicText.ts'
import {
  a,
  groupKey,
  hintKey,
  nameKey,
  opKey,
  presetHintKey,
  presetKey,
} from './strings.ts'

const MAX_CHARS = 2_000_000
const MAX_FILE_BYTES = 5 * 1024 * 1024
const MAIN_GROUPS: readonly Group[] = GROUPS.slice(0, 2)
const EXTRA_GROUPS: readonly Group[] = GROUPS.slice(2)

export default function ArabicTextToolkit({ locale }: { locale: Locale }) {
  const id = useId()
  const n = (value: number) => formatNumber(value, locale)
  const [text, setText] = useState(ARABIC_SAMPLE)
  const [options, setOptions] = useState<Options>(() =>
    presetOptions('training'),
  )
  const [reveal, setReveal] = useState(false)
  const [fileError, setFileError] = useState('')

  const tooLong = text.length > MAX_CHARS
  const input = useDeferredValue(tooLong ? text.slice(0, MAX_CHARS) : text)
  const result = useMemo(
    () => normaliseArabic(input, options),
    [input, options],
  )
  const before = useMemo(() => analyseArabic(input), [input])
  const after = useMemo(() => analyseArabic(result.text), [result.text])
  const invisible = useMemo(() => findInvisible(input), [input])
  const tokensBefore = useMemo(() => estimateTokens(input), [input])
  const tokensAfter = useMemo(() => estimateTokens(result.text), [result.text])
  const saving = tokensBefore
    ? Math.round((1 - tokensAfter / tokensBefore) * 100)
    : 0
  const shown = reveal ? revealInvisible(result.text) : result.text
  const preset = activePreset(options)

  async function onFile(file: File) {
    setFileError('')
    const read = await readTextFile(file, MAX_FILE_BYTES)
    if (read.ok) setText(read.text)
    else
      setFileError(
        read.reason === 'tooLarge'
          ? a(locale, 'fileTooLarge', { max: '5 MB' })
          : read.reason === 'binary'
            ? a(locale, 'fileBinary')
            : a(locale, 'fileUnreadable'),
      )
  }

  const groupBlock = (group: Group) => (
    <fieldset key={group} className="field arabic-text-group">
      <legend>{a(locale, groupKey(group))}</legend>
      {OPERATIONS.filter((op) => op.group === group).map((op) => {
        const hint = a(locale, hintKey(op.id))
        return (
          <label key={op.id} className="check">
            <input
              type="checkbox"
              checked={!!options[op.id]}
              onChange={() => setOptions((o) => toggleOption(o, op.id))}
            />
            <span>
              {a(locale, opKey(op.id))}
              {hint && <span className="hint arabic-text-op-hint">{hint}</span>}
            </span>
          </label>
        )
      })}
    </fieldset>
  )

  const extraOn = OPERATIONS.filter(
    (op) => EXTRA_GROUPS.includes(op.group) && options[op.id],
  ).length

  return (
    <div className="arabic-text">
      <fieldset className="arabic-text-chips">
        <legend className="arabic-text-label">
          {a(locale, 'presetLegend')}
        </legend>
        <ul className="chip-list">
          {(Object.keys(PRESETS) as PresetId[]).map((p) => (
            <li key={p}>
              <button
                type="button"
                className="chip"
                aria-pressed={preset === p}
                onClick={() => setOptions(presetOptions(p))}
              >
                {a(locale, presetKey(p))}
              </button>
            </li>
          ))}
        </ul>
        <p className="hint">
          {preset ? a(locale, presetHintKey(preset)) : a(locale, 'presetHint')}
        </p>
      </fieldset>

      <div className="tool-cols">
        <div>
          <div className="field">
            <label htmlFor={`${id}-in`}>{a(locale, 'input')}</label>
            <textarea
              id={`${id}-in`}
              dir="auto"
              rows={8}
              spellCheck={false}
              value={text}
              aria-describedby={`${id}-in-hint`}
              aria-invalid={tooLong}
              onChange={(e) => setText(e.target.value)}
            />
            <p id={`${id}-in-hint`} className="hint">
              {a(locale, 'inputHint')}
            </p>
          </div>
          {tooLong && (
            <p className="error" role="alert">
              {a(locale, 'tooLong', { max: n(MAX_CHARS) })}
            </p>
          )}
          <div className="tool-bar">
            <button
              type="button"
              className="button-outline small"
              onClick={() => setText(ARABIC_SAMPLE)}
            >
              {a(locale, 'sample')}
            </button>
            <button
              type="button"
              className="button-outline small"
              onClick={() => setText('')}
            >
              {a(locale, 'clear')}
            </button>
          </div>
          <FileDrop
            locale={locale}
            accept=".txt,.md,.csv,.tsv,.jsonl,.json,text/plain"
            label={a(locale, 'chooseFile')}
            onFile={onFile}
          />
          {fileError && (
            <p className="error" role="alert">
              {fileError}
            </p>
          )}

          <div className="stat-row">
            <div>
              <span>{a(locale, 'characters')}</span>
              <strong>{n(before.characters)}</strong>
              <span>{a(locale, 'words', { count: n(before.words) })}</span>
            </div>
            <div>
              <span>{a(locale, 'arabic')}</span>
              <strong>{n(before.arabicShare)}%</strong>
              <span>{a(locale, 'ofLetters')}</span>
            </div>
            <div>
              <span>{a(locale, 'diacritics')}</span>
              <strong>{n(before.diacritics)}</strong>
              <span>
                {a(locale, 'tatweelCount', { count: n(before.tatweel) })}
              </span>
            </div>
            <div>
              <span>{a(locale, 'invisible')}</span>
              <strong>{n(before.invisible)}</strong>
              <span>
                {before.invisible
                  ? a(locale, 'cannotSee')
                  : a(locale, 'noneFound')}
              </span>
            </div>
          </div>

          {invisible.length > 0 && (
            <div className="notice">
              <p>{a(locale, 'invisibleFound')}</p>
              <ul className="chip-list">
                {invisible.map((item) => (
                  <li key={item.code} className="tag">
                    <bdi className="mono">{item.code}</bdi>{' '}
                    {a(locale, nameKey(item.name))} · {n(item.count)}×
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h2>{a(locale, 'operations')}</h2>
          <p className="hint">{a(locale, 'operationsHint')}</p>
          {MAIN_GROUPS.map(groupBlock)}
          <details className="arabic-text-more">
            <summary>{a(locale, 'moreOptions', { count: n(extraOn) })}</summary>
            {EXTRA_GROUPS.map(groupBlock)}
          </details>
        </div>

        <section aria-labelledby={`${id}-result`}>
          <h2 id={`${id}-result`}>{a(locale, 'result')}</h2>
          <div className="field">
            <label htmlFor={`${id}-out`}>{a(locale, 'output')}</label>
            <textarea
              id={`${id}-out`}
              dir="auto"
              rows={10}
              readOnly
              spellCheck={false}
              value={shown}
            />
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={reveal}
              onChange={(e) => setReveal(e.target.checked)}
            />
            {a(locale, 'reveal')}
          </label>
          <p className="hint">
            {a(locale, 'resultMeta', {
              chars: n(after.characters),
              tokens: n(tokensAfter),
            })}
            {saving > 0 && ` · ${a(locale, 'fewer', { percent: n(saving) })}`}
          </p>
          <div className="actions">
            <button
              type="button"
              className="button"
              disabled={!result.text}
              onClick={() =>
                downloadBlob(
                  new Blob([result.text], { type: 'text/plain;charset=utf-8' }),
                  'normalised.txt',
                )
              }
            >
              {a(locale, 'download')}
            </button>
            <CopyButton
              text={result.text}
              locale={locale}
              label={a(locale, 'copyResult')}
              disabled={!result.text}
            />
          </div>

          <div className="stat-row">
            <div>
              <span>{a(locale, 'tokens')}</span>
              <strong>≈ {n(tokensAfter)}</strong>
              <span>{a(locale, 'was', { count: n(tokensBefore) })}</span>
            </div>
            <div>
              <span>{a(locale, 'lines')}</span>
              <strong>{n(after.lines)}</strong>
              <span>
                {a(locale, 'unique', { count: n(after.uniqueLines) })}
              </span>
            </div>
            <div>
              <span>{a(locale, 'invisible')}</span>
              <strong>{n(after.invisible)}</strong>
              <span>{a(locale, 'was', { count: n(before.invisible) })}</span>
            </div>
          </div>

          <div aria-live="polite">
            <p className="status">
              {result.changes.length === 0
                ? a(locale, 'nothingChanged')
                : result.changes.length === 1
                  ? a(locale, 'changedOne')
                  : a(locale, 'changedMany', {
                      count: n(result.changes.length),
                    })}
            </p>
            {result.changes.length > 0 && (
              <ul className="issue-list">
                {result.changes.map((c) => (
                  <li key={c.id}>
                    {a(locale, opKey(c.id))}{' '}
                    <span className="hint">
                      (
                      {c.delta > 0
                        ? a(locale, 'removedChars', { count: n(c.delta) })
                        : a(locale, 'replacedOnly')}
                      )
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="hint">{a(locale, 'estimateNote')}</p>
        </section>
      </div>
    </div>
  )
}
