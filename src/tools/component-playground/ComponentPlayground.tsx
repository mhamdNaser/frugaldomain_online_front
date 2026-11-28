import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { useHydrated } from '../../pages/account/useSearchParam.ts'
import { useHashSlug } from '../component-library/hash.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import {
  buildDocument,
  byteLength,
  lineCount,
  MAX_EDITOR_CHARS,
  MAX_FILE_BYTES,
  postRender,
  renderMessage,
  SAMPLE,
  type Dir,
  type Theme,
} from './playground.ts'
import { p } from './strings.ts'

type Width = 'mobile' | 'tablet' | 'desktop'
type Loaded = { slug: string; ok: boolean }

const DEBOUNCE_MS = 300

export default function ComponentPlayground({ locale }: { locale: Locale }) {
  const id = useId()
  const hydrated = useHydrated()
  const hashSlug = useHashSlug()
  const [source, setSource] = useState(SAMPLE)
  const [width, setWidth] = useState<Width>('desktop')
  const [dir, setDir] = useState<Dir>('ltr')
  const [theme, setTheme] = useState<Theme>('light')
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [fileError, setFileError] = useState('')
  const [frameKey, setFrameKey] = useState(0)

  const doc = useMemo(
    () => buildDocument(source, dir, theme),
    [source, dir, theme],
  )
  const message = useMemo(() => renderMessage(doc, dir), [doc, dir])
  const latest = useRef(message)
  const shown = useRef<typeof message>(null)
  const posted = useRef(-1)
  const frameRef = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    latest.current = message
  }, [message])

  // Each render gets a fresh frame: sandbox.html takes one message, and a new
  // document also stops timers left running by the previous markup.
  useEffect(() => {
    if (!message || message === shown.current) return
    const timer = setTimeout(() => {
      if (latest.current !== shown.current) setFrameKey((k) => k + 1)
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [message])

  function onFrameLoad() {
    // The frame may fire load again after it replaces its document.
    if (posted.current === frameKey) return
    const next = latest.current
    if (!next) return
    if (postRender(frameRef.current?.contentWindow, next)) {
      posted.current = frameKey
      shown.current = next
    }
  }

  // #c=<slug> loads a template from the library.
  useEffect(() => {
    if (!hashSlug) return
    let cancelled = false
    fetch(`/components/${hashSlug}/template.html`)
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.text()
      })
      .then((text) => {
        if (cancelled) return
        setSource(text.slice(0, MAX_EDITOR_CHARS))
        setLoaded({ slug: hashSlug, ok: true })
      })
      .catch(() => {
        if (!cancelled) setLoaded({ slug: hashSlug, ok: false })
      })
    return () => {
      cancelled = true
    }
  }, [hashSlug])

  async function openFile(file: File) {
    setFileError('')
    if (!/\.html?$/i.test(file.name) && file.type !== 'text/html')
      return setFileError(p(locale, 'fileType'))
    if (file.size > MAX_FILE_BYTES)
      return setFileError(
        p(locale, 'fileTooBig', { size: formatBytes(locale, file.size) }),
      )
    try {
      setSource(await file.text())
    } catch {
      setFileError(p(locale, 'fileRead'))
    }
  }

  function download() {
    downloadBlob(
      new Blob([source], { type: 'text/html;charset=utf-8' }),
      `${loaded?.ok ? loaded.slug : 'component'}.html`,
    )
  }

  const loading = hashSlug !== null && loaded?.slug !== hashSlug
  const status = loading
    ? p(locale, 'loading')
    : loaded?.ok && loaded.slug === hashSlug
      ? p(locale, 'loaded', { slug: loaded.slug })
      : ''

  return (
    <div className="tool-cols">
      <div>
        <div className="field">
          <label htmlFor={`${id}-src`}>{p(locale, 'source')}</label>
          <textarea
            id={`${id}-src`}
            className="mono cp-editor"
            dir="ltr"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            maxLength={MAX_EDITOR_CHARS}
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
          <p className="hint">
            {p(locale, 'stats', {
              lines: lineCount(source),
              size: formatBytes(locale, byteLength(source)),
            })}
          </p>
        </div>
        <p className="status" aria-live="polite">
          {status}
        </p>
        {loaded && !loaded.ok && loaded.slug === hashSlug && (
          <p className="error" role="alert">
            {p(locale, 'loadFailed', { slug: loaded.slug })}
          </p>
        )}
        <div className="tool-bar">
          <CopyButton
            text={source}
            locale={locale}
            label={p(locale, 'copySource')}
          />
          <button type="button" className="button small" onClick={download}>
            {p(locale, 'download')}
          </button>
          <button
            type="button"
            className="button-outline small"
            onClick={() => setSource(SAMPLE)}
          >
            {p(locale, 'sample')}
          </button>
        </div>
        <FileDrop
          locale={locale}
          accept=".html,.htm,text/html"
          label={p(locale, 'openFile')}
          onFile={(file) => void openFile(file)}
        />
        {fileError && (
          <p className="error" role="alert">
            {fileError}
          </p>
        )}
      </div>

      <div>
        <h2 className="cp-heading">{p(locale, 'preview')}</h2>
        <div className="tool-bar">
          <Segmented
            legend={p(locale, 'width')}
            value={width}
            onChange={setWidth}
            options={[
              { value: 'mobile', label: p(locale, 'mobile') },
              { value: 'tablet', label: p(locale, 'tablet') },
              { value: 'desktop', label: p(locale, 'desktop') },
            ]}
          />
          <Segmented
            legend={p(locale, 'direction')}
            value={dir}
            onChange={setDir}
            options={[
              { value: 'ltr', label: p(locale, 'ltr') },
              { value: 'rtl', label: p(locale, 'rtl') },
            ]}
          />
          <Segmented
            legend={p(locale, 'theme')}
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: p(locale, 'light') },
              { value: 'dark', label: p(locale, 'dark') },
            ]}
          />
        </div>
        <p className="hint">{p(locale, 'themeHint')}</p>
        {!message && (
          <p className="error" role="alert">
            {p(locale, 'tooBig')}
          </p>
        )}
        <div className="cl-stage">
          {hydrated && (
            <iframe
              key={frameKey}
              ref={frameRef}
              src="/components/sandbox.html"
              sandbox="allow-scripts"
              title={p(locale, 'frameTitle')}
              className={`preview-frame cp-frame cl-w-${width} cl-scheme-${theme}`}
              onLoad={onFrameLoad}
            />
          )}
        </div>
        <p className="notice">{p(locale, 'sandboxNote')}</p>
        <p className="hint">
          {p(locale, 'libraryHint')}{' '}
          <a href={`/${locale}/tools/component-library`}>
            {p(locale, 'libraryLink')}
          </a>{' '}
          {p(locale, 'libraryHintEnd')}
        </p>
      </div>
    </div>
  )
}
