import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, Segmented, Tabs } from '../kit.tsx'
import { tabPanelProps } from '../kitText.ts'
import {
  CATEGORIES,
  catalog,
  countIn,
  filterCatalog,
  PAGE_SIZE,
  previewSrc,
  templateUrl,
  type CatalogEntry,
  type Category,
  type Dir,
  type Sort,
} from './catalog.ts'
import { setHashSlug, useHashSlug } from './hash.ts'
import { categoryLabels, l } from './strings.ts'

const COUNTS = Object.fromEntries(
  (['all', ...CATEGORIES] as const).map((c) => [c, countIn(c)]),
) as Record<Category | 'all', number>

type Width = 'mobile' | 'tablet' | 'desktop'
type Scheme = 'auto' | 'light' | 'dark'
type View = 'preview' | 'code'

// Fetched template text, shared by every preview opened during this visit.
const sources = new Map<string, string>()

async function loadSource(slug: string): Promise<string> {
  const cached = sources.get(slug)
  if (cached !== undefined) return cached
  const response = await fetch(templateUrl(slug))
  if (!response.ok) throw new Error(String(response.status))
  const text = await response.text()
  sources.set(slug, text)
  return text
}

export default function ComponentLibrary({ locale }: { locale: Locale }) {
  const id = useId()
  const openSlug = useHashSlug()
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  const [category, setCategory] = useState<Category | 'all'>('all')
  const [sort, setSort] = useState<Sort>('catalogue')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const results = useMemo(
    () => filterCatalog(catalog, deferredQuery, category, sort, locale),
    [deferredQuery, category, sort, locale],
  )
  const shown = results.slice(0, limit)
  const open = openSlug
    ? (catalog.find((e) => e.slug === openSlug) ?? null)
    : null

  const cardId = (slug: string) => `${id}-card-${slug}`

  function close() {
    const slug = openSlug
    setHashSlug(null)
    if (slug) document.getElementById(cardId(slug))?.focus()
  }

  function reset() {
    setQuery('')
    setCategory('all')
    setLimit(PAGE_SIZE)
  }

  return (
    <div className="cl">
      <div className="tool-bar">
        <div className="field grow">
          <label htmlFor={`${id}-q`}>{l(locale, 'search')}</label>
          <input
            id={`${id}-q`}
            type="search"
            value={query}
            maxLength={200}
            placeholder={l(locale, 'searchPlaceholder')}
            onChange={(e) => {
              setQuery(e.target.value)
              setLimit(PAGE_SIZE)
            }}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-sort`}>{l(locale, 'sort')}</label>
          <select
            id={`${id}-sort`}
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
          >
            <option value="catalogue">{l(locale, 'sortCatalogue')}</option>
            <option value="name">{l(locale, 'sortName')}</option>
          </select>
        </div>
      </div>

      <fieldset className="cl-cats">
        <legend className="visually-hidden">{l(locale, 'categories')}</legend>
        <ul className="chip-list">
          {(['all', ...CATEGORIES] as const).map((c) => (
            <li key={c}>
              <button
                type="button"
                className="chip"
                aria-pressed={category === c}
                onClick={() => {
                  setCategory(c)
                  setLimit(PAGE_SIZE)
                }}
              >
                {`${c === 'all' ? l(locale, 'all') : categoryLabels[locale][c]} (${COUNTS[c]})`}
              </button>
            </li>
          ))}
        </ul>
      </fieldset>

      <p className="status" aria-live="polite">
        {l(locale, 'results', { shown: results.length, total: catalog.length })}
      </p>

      {open && (
        <Preview key={open.slug} entry={open} locale={locale} onClose={close} />
      )}

      {results.length === 0 ? (
        <div className="notice">
          <p>{l(locale, 'noResults')}</p>
          <button
            type="button"
            className="button-outline small"
            onClick={reset}
          >
            {l(locale, 'clearFilters')}
          </button>
        </div>
      ) : (
        <ul className="cl-grid">
          {shown.map((entry) => (
            <li key={entry.slug}>
              <button
                type="button"
                id={cardId(entry.slug)}
                className="cl-card"
                aria-pressed={entry.slug === openSlug}
                aria-label={l(locale, 'previewOf', {
                  name: entry.name[locale],
                })}
                onClick={() => setHashSlug(entry.slug)}
              >
                <span className="tag">
                  {categoryLabels[locale][entry.category]}
                </span>
                <strong>{entry.name[locale]}</strong>
                <span className="cl-summary">{entry.summary[locale]}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {results.length > limit && (
        <p className="cl-more">
          <button
            type="button"
            className="button-outline"
            onClick={() => setLimit((n) => n + PAGE_SIZE)}
          >
            {l(locale, 'showMore', { count: results.length - limit })}
          </button>
        </p>
      )}
    </div>
  )
}

function Preview({
  entry,
  locale,
  onClose,
}: {
  entry: CatalogEntry
  locale: Locale
  onClose: () => void
}) {
  const id = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [view, setView] = useState<View>('preview')
  const [width, setWidth] = useState<Width>('desktop')
  const [dir, setDir] = useState<Dir>(locale === 'ar' ? 'rtl' : 'ltr')
  const [scheme, setScheme] = useState<Scheme>('auto')
  const [source, setSource] = useState<string | null>(
    () => sources.get(entry.slug) ?? null,
  )
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')
  const name = entry.name[locale]

  useEffect(() => {
    headingRef.current?.focus()
    headingRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [])

  async function fetchSource(): Promise<string | null> {
    if (source !== null) return source
    setState('loading')
    try {
      const text = await loadSource(entry.slug)
      setSource(text)
      setState('idle')
      return text
    } catch {
      setState('error')
      return null
    }
  }

  function changeView(next: View) {
    setView(next)
    if (next === 'code') void fetchSource()
  }

  async function download() {
    const text = await fetchSource()
    if (text !== null)
      downloadBlob(
        new Blob([text], { type: 'text/html;charset=utf-8' }),
        `${entry.slug}.html`,
      )
  }

  return (
    <section className="cl-preview" aria-labelledby={`${id}-h`}>
      <div className="cl-preview-head">
        <div>
          <h2 id={`${id}-h`} ref={headingRef} tabIndex={-1}>
            {name}
          </h2>
          <p className="hint">
            {entry.summary[locale]}{' '}
            {l(locale, 'size', { size: formatBytes(locale, entry.bytes) })}
          </p>
        </div>
        <button
          type="button"
          className="button-outline small"
          onClick={onClose}
        >
          {l(locale, 'close')}
        </button>
      </div>

      <div className="tool-bar">
        <button
          type="button"
          className="button small"
          onClick={() => void download()}
        >
          {l(locale, 'download')}
        </button>
        <a
          className="button-outline small"
          href={`/${locale}/tools/component-playground#c=${entry.slug}`}
        >
          {l(locale, 'openPlayground')}
        </a>
      </div>

      <Tabs
        id={id}
        label={l(locale, 'tabsLabel')}
        tabs={[
          { value: 'preview', label: l(locale, 'tabPreview') },
          { value: 'code', label: l(locale, 'tabCode') },
        ]}
        value={view}
        onChange={changeView}
      />

      {view === 'preview' ? (
        <div {...tabPanelProps(id, 'preview')}>
          <div className="tool-bar">
            <Segmented
              legend={l(locale, 'width')}
              value={width}
              onChange={setWidth}
              options={[
                { value: 'mobile', label: l(locale, 'mobile') },
                { value: 'tablet', label: l(locale, 'tablet') },
                { value: 'desktop', label: l(locale, 'desktop') },
              ]}
            />
            <Segmented
              legend={l(locale, 'direction')}
              value={dir}
              onChange={setDir}
              options={[
                { value: 'ltr', label: l(locale, 'ltr') },
                { value: 'rtl', label: l(locale, 'rtl') },
              ]}
            />
            {entry.theme ? null : (
              <Segmented
                legend={l(locale, 'theme')}
                value={scheme}
                onChange={setScheme}
                options={[
                  { value: 'auto', label: l(locale, 'themeAuto') },
                  { value: 'light', label: l(locale, 'themeLight') },
                  { value: 'dark', label: l(locale, 'themeDark') },
                ]}
              />
            )}
          </div>
          {entry.theme === 'dark' && (
            <p className="hint">{l(locale, 'pinnedDark')}</p>
          )}
          <div className="cl-stage">
            <iframe
              // Height is per template: a CSSOM write, not a style attribute (CSP).
              ref={(el) => el?.style.setProperty('--cl-h', `${entry.height}px`)}
              src={previewSrc(entry.slug, dir)}
              sandbox="allow-scripts"
              title={l(locale, 'frameTitle', { name })}
              loading="lazy"
              className={`preview-frame cl-frame cl-w-${width} cl-scheme-${scheme}`}
            />
          </div>
          <p className="hint">{l(locale, 'sandboxNote')}</p>
        </div>
      ) : (
        <div {...tabPanelProps(id, 'code')}>
          {state === 'error' && (
            <p className="error" role="alert">
              {l(locale, 'loadFailed')}
            </p>
          )}
          {state === 'loading' && (
            <p className="status" aria-live="polite">
              {l(locale, 'loading')}
            </p>
          )}
          {source !== null && (
            <>
              <div className="tool-bar">
                <CopyButton
                  text={source}
                  locale={locale}
                  label={l(locale, 'copyCode')}
                />
              </div>
              <pre className="code-out" dir="ltr">
                <code>{source}</code>
              </pre>
            </>
          )}
        </div>
      )}
    </section>
  )
}
