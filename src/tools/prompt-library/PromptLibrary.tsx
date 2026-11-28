import { useId, useMemo, useRef, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { useHydrated } from '../../pages/account/useSearchParam.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton } from '../kit.tsx'
import { readTextFile } from '../jsonl-validator/textFile.ts'
import { estimateTokens, formatNumber } from '../jsonl-validator/tokens.ts'
import {
  allTags,
  commitVersion,
  createPrompt,
  deletePrompt,
  exportPrompts,
  fillPrompt,
  filterPrompts,
  findVariables,
  importPrompts,
  loadPrompts,
  MAX_BODY,
  MAX_IMPORT_BYTES,
  MAX_PROMPTS,
  MAX_TITLE,
  missingVariables,
  parseTags,
  restoreVersion,
  savePrompts,
  starterPrompts,
  updatePrompt,
  type Prompt,
} from './library.ts'
import { p } from './strings.ts'

const nowIso = () => new Date().toISOString()

function storage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export default function PromptLibrary({ locale }: { locale: Locale }) {
  const id = useId()
  const hydrated = useHydrated()
  const defaults = useMemo(() => starterPrompts(locale), [locale])
  // Prerender shows the starters; after hydration the saved library takes over.
  const stored = useMemo(() => {
    const s = hydrated ? storage() : null
    return s ? loadPrompts(s) : null
  }, [hydrated])
  const [edited, setEdited] = useState<Prompt[] | null>(null)
  const prompts = edited ?? stored ?? defaults

  const [activeId, setActiveId] = useState<string | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [search, setSearch] = useState('')
  const [tag, setTag] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [confirming, setConfirming] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const bodyAtFocus = useRef<string | null>(null)

  const active =
    prompts.find((x) => x.id === activeId) ??
    (activeId === null ? prompts[0] : undefined) ??
    null

  /** Every change goes through here: update state and save to this browser. */
  const commit = (next: Prompt[]) => {
    setEdited(next)
    const s = storage()
    setSaveFailed(!s || !savePrompts(s, next))
  }

  const tags = useMemo(() => allTags(prompts), [prompts])
  const visible = useMemo(
    () => filterPrompts(prompts, search, tag),
    [prompts, search, tag],
  )
  const body = active?.body ?? ''
  const variables = useMemo(() => findVariables(body), [body])
  const filled = useMemo(() => fillPrompt(body, values), [body, values])
  const missing = useMemo(() => missingVariables(body, values), [body, values])
  const tokens = useMemo(() => estimateTokens(filled), [filled])
  const n = (value: number) => formatNumber(value, locale)

  const announce = (message: string) => {
    setError('')
    setStatus(message)
  }
  const fail = (message: string) => {
    setStatus('')
    setError(message)
  }

  const select = (next: string | null) => {
    setActiveId(next)
    setValues({})
    setConfirming(false)
  }

  const patch = (changes: Partial<Pick<Prompt, 'title' | 'tags' | 'body'>>) => {
    if (active) commit(updatePrompt(prompts, active.id, changes, nowIso()))
  }

  function add() {
    const made = createPrompt(
      prompts,
      { title: p(locale, 'newTitle'), body: p(locale, 'newBody') },
      nowIso(),
    )
    if (!made) {
      fail(p(locale, 'full', { max: n(MAX_PROMPTS) }))
      return
    }
    commit(made.prompts)
    setSearch('')
    setTag(null)
    select(made.id)
    announce('')
  }

  function remove() {
    if (!active) return
    const next = deletePrompt(prompts, active.id)
    commit(next)
    select(next[0]?.id ?? null)
    announce(p(locale, 'deleted'))
  }

  async function importFile(file: File) {
    const read = await readTextFile(file, MAX_IMPORT_BYTES)
    if (!read.ok) {
      fail(
        p(locale, `importError.${read.reason}`, {
          max: `${MAX_IMPORT_BYTES / 1024 / 1024} MB`,
        }),
      )
      return
    }
    const result = importPrompts(prompts, read.text, nowIso())
    if (!result.ok) {
      fail(p(locale, `importError.${result.error}`, { max: n(MAX_PROMPTS) }))
      return
    }
    commit(result.prompts)
    announce(
      p(locale, 'imported', {
        added: n(result.added),
        updated: n(result.updated),
      }),
    )
  }

  const dateText = (iso: string) => {
    const d = new Date(iso)
    return Number.isNaN(d.getTime())
      ? '—'
      : d.toLocaleString(locale === 'ar' ? 'ar-u-nu-latn' : 'en-GB')
  }

  return (
    <div className="prompt-library">
      <div className="tool-cols prompt-library-cols">
        <section aria-labelledby={`${id}-list`}>
          <h2 id={`${id}-list`}>{p(locale, 'prompts')}</h2>
          <p className="hint">
            {p(locale, 'stored', { count: n(prompts.length) })}
          </p>
          <div className="tool-bar">
            <button type="button" className="button small" onClick={add}>
              {p(locale, 'newPrompt')}
            </button>
          </div>
          <div className="field">
            <label htmlFor={`${id}-search`}>{p(locale, 'search')}</label>
            <input
              id={`${id}-search`}
              type="search"
              dir="auto"
              value={search}
              aria-describedby={`${id}-search-hint`}
              onChange={(e) => setSearch(e.target.value)}
            />
            <p id={`${id}-search-hint`} className="hint">
              {p(locale, 'searchHint')}
            </p>
          </div>
          {tags.length > 0 && (
            <fieldset className="prompt-library-chips">
              <legend>{p(locale, 'filterTag')}</legend>
              <ul className="chip-list">
                <li>
                  <button
                    type="button"
                    className="chip"
                    aria-pressed={tag === null}
                    onClick={() => setTag(null)}
                  >
                    {p(locale, 'allTags')}
                  </button>
                </li>
                {tags.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      className="chip"
                      aria-pressed={tag === t}
                      onClick={() => setTag(tag === t ? null : t)}
                    >
                      <bdi>{t}</bdi>
                    </button>
                  </li>
                ))}
              </ul>
            </fieldset>
          )}
          {visible.length === 0 ? (
            <p className="status">{p(locale, 'nothingMatches')}</p>
          ) : (
            <ul className="prompt-library-list">
              {visible.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="prompt-library-item"
                    aria-current={item.id === active?.id ? 'true' : undefined}
                    onClick={() => select(item.id)}
                  >
                    <strong dir="auto">{item.title}</strong>
                    <span className="hint" dir="auto">
                      {item.tags.length
                        ? item.tags.join(' · ')
                        : p(locale, 'noTags')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="tool-bar">
            <label htmlFor={`${id}-import`} className="button-outline small">
              {p(locale, 'importLabel')}
            </label>
            <input
              id={`${id}-import`}
              type="file"
              accept=".json,application/json"
              className="visually-hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void importFile(file)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              className="button-outline small"
              onClick={() =>
                downloadBlob(
                  new Blob([exportPrompts(prompts, nowIso())], {
                    type: 'application/json',
                  }),
                  'prompt-library.json',
                )
              }
            >
              {p(locale, 'exportLabel')}
            </button>
          </div>
          <div aria-live="polite">
            {status && <p className="status">{status}</p>}
          </div>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {saveFailed && (
            <p className="error" role="alert">
              {p(locale, 'saveFailed')}
            </p>
          )}
          <p className="hint">{p(locale, 'storageNote')}</p>
        </section>

        {active ? (
          <div>
            <section aria-labelledby={`${id}-edit`}>
              <h2 id={`${id}-edit`}>{p(locale, 'edit')}</h2>
              <div className="field">
                <label htmlFor={`${id}-title`}>{p(locale, 'title')}</label>
                <input
                  id={`${id}-title`}
                  type="text"
                  dir="auto"
                  maxLength={MAX_TITLE}
                  value={active.title}
                  onChange={(e) => patch({ title: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor={`${id}-tags`}>{p(locale, 'tags')}</label>
                <TagsInput
                  id={`${id}-tags`}
                  key={active.id}
                  hintId={`${id}-tags-hint`}
                  tags={active.tags}
                  onChange={(next) => patch({ tags: next })}
                />
                <p id={`${id}-tags-hint`} className="hint">
                  {p(locale, 'tagsHint')}
                </p>
              </div>
              <div className="field">
                <label htmlFor={`${id}-body`}>{p(locale, 'body')}</label>
                <textarea
                  id={`${id}-body`}
                  className="mono"
                  dir="auto"
                  rows={10}
                  spellCheck={false}
                  maxLength={MAX_BODY}
                  value={active.body}
                  aria-describedby={`${id}-body-hint`}
                  onFocus={() => {
                    bodyAtFocus.current = active.body
                  }}
                  onBlur={() => {
                    const before = bodyAtFocus.current
                    bodyAtFocus.current = null
                    if (before !== null && before.trim() !== active.body.trim())
                      commit(
                        commitVersion(prompts, active.id, before, nowIso()),
                      )
                  }}
                  onChange={(e) => patch({ body: e.target.value })}
                />
                <p id={`${id}-body-hint`} className="hint">
                  {p(locale, 'bodyHint')}
                </p>
              </div>

              {confirming ? (
                <div className="notice">
                  <p>{p(locale, 'confirmDelete', { title: active.title })}</p>
                  <div className="actions">
                    <button type="button" className="button" onClick={remove}>
                      {p(locale, 'confirmYes')}
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => setConfirming(false)}
                    >
                      {p(locale, 'cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="button-outline small"
                  onClick={() => setConfirming(true)}
                >
                  {p(locale, 'delete')}
                </button>
              )}

              {active.versions.length > 0 && (
                <>
                  <h3>{p(locale, 'versions')}</h3>
                  <ul className="issue-list">
                    {active.versions.map((v, i) => (
                      <li
                        key={`${v.savedAt}-${i}`}
                        className="prompt-library-version"
                      >
                        <span className="hint">{dateText(v.savedAt)}</span>{' '}
                        <span dir="auto">{v.body.slice(0, 60)}…</span>{' '}
                        <button
                          type="button"
                          className="button-outline small"
                          aria-label={p(locale, 'restoreLabel', {
                            date: dateText(v.savedAt),
                          })}
                          onClick={() => {
                            commit(
                              restoreVersion(prompts, active.id, i, nowIso()),
                            )
                            announce(p(locale, 'restored'))
                          }}
                        >
                          {p(locale, 'restore')}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>

            <section aria-labelledby={`${id}-fill`}>
              <h2 id={`${id}-fill`}>{p(locale, 'fill')}</h2>
              <p className="hint">
                {variables.length === 0
                  ? p(locale, 'varsNone')
                  : variables.length === 1
                    ? p(locale, 'varsOne')
                    : p(locale, 'varsMany', { count: n(variables.length) })}
              </p>
              {variables.map((name) => (
                <div className="field" key={name}>
                  <label htmlFor={`${id}-var-${name}`}>
                    <bdi className="mono">{name}</bdi>
                  </label>
                  <textarea
                    id={`${id}-var-${name}`}
                    dir="auto"
                    rows={2}
                    maxLength={MAX_BODY}
                    value={values[name] ?? ''}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [name]: e.target.value }))
                    }
                  />
                </div>
              ))}
              <div className="field">
                <label htmlFor={`${id}-out`}>{p(locale, 'filled')}</label>
                <textarea
                  id={`${id}-out`}
                  dir="auto"
                  rows={10}
                  readOnly
                  value={filled}
                  aria-describedby={`${id}-out-meta`}
                />
                <p id={`${id}-out-meta`} className="hint" aria-live="polite">
                  {p(locale, 'meta', { tokens: n(tokens) })} ·{' '}
                  {missing.length
                    ? p(locale, 'unfilled', {
                        count: n(missing.length),
                        names: missing.join(', '),
                      })
                    : p(locale, 'allFilled')}
                </p>
              </div>
              <div className="actions">
                <CopyButton
                  text={filled}
                  locale={locale}
                  className="button"
                  label={p(locale, 'copyFilled')}
                  disabled={!filled}
                />
              </div>
              <p className="hint">{p(locale, 'estimateNote')}</p>
            </section>
          </div>
        ) : (
          <p className="status">{p(locale, 'nothingSelected')}</p>
        )}
      </div>
    </div>
  )
}

/** Keeps the raw text while typing (so "a, " is not collapsed mid-word). */
function TagsInput({
  id,
  hintId,
  tags,
  onChange,
}: {
  id: string
  hintId: string
  tags: string[]
  onChange: (tags: string[]) => void
}) {
  const [text, setText] = useState(tags.join(', '))
  return (
    <input
      id={id}
      type="text"
      dir="auto"
      value={text}
      aria-describedby={hintId}
      onChange={(e) => {
        setText(e.target.value)
        onChange(parseTags(e.target.value))
      }}
    />
  )
}
