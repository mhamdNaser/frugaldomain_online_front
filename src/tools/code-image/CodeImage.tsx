import { useDeferredValue, useEffect, useId, useRef, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { useHydrated } from '../../pages/account/useSearchParam.ts'
import { downloadBlob } from '../download.ts'
import { Segmented } from '../kit.tsx'
import { canvasToPng } from '../og-image/canvasArt.ts'
import {
  CODE_LANGUAGES,
  CODE_SAMPLE,
  CODE_THEMES,
  MAX_CODE_CHARS,
  MAX_CODE_LINES,
  renderCodeImage,
  splitLines,
  type CodeOptions,
  type LanguageId,
  type Layout,
  type ThemeId,
} from './codeArt.ts'
import { c, type CodeKey } from './strings.ts'

const fmt = (locale: Locale, n: number) =>
  new Intl.NumberFormat(locale).format(n)

const fileStem = (title: string) =>
  title
    .replace(/\.[^.]*$/, '')
    .replace(/[^\w.-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'code'

export default function CodeImage({ locale }: { locale: Locale }) {
  const id = useId()
  const hydrated = useHydrated()
  const [code, setCode] = useState(CODE_SAMPLE)
  const [language, setLanguage] = useState<LanguageId>('javascript')
  const [theme, setTheme] = useState<ThemeId>('midnight')
  const [padding, setPadding] = useState(48)
  const [fontSize, setFontSize] = useState(16)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [chrome, setChrome] = useState(true)
  const [title, setTitle] = useState('orders.js')
  const [layout, setLayout] = useState<Layout | null>(null)
  const [tooBig, setTooBig] = useState(false)
  const [message, setMessage] = useState<{
    key: CodeKey
    error: boolean
  } | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const deferredCode = useDeferredValue(code)
  const tooLong =
    code.length > MAX_CODE_CHARS || splitLines(code).length > MAX_CODE_LINES
  const empty = code.trim() === ''
  const options: CodeOptions = {
    code: deferredCode,
    language,
    theme,
    padding,
    fontSize,
    lineNumbers,
    chrome,
    title,
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const deferredTooLong =
      deferredCode.length > MAX_CODE_CHARS ||
      splitLines(deferredCode).length > MAX_CODE_LINES
    const result = deferredTooLong
      ? null
      : renderCodeImage(canvas, {
          code: deferredCode,
          language,
          theme,
          padding,
          fontSize,
          lineNumbers,
          chrome,
          title,
        })
    setLayout(result)
    setTooBig(!deferredTooLong && deferredCode.trim() !== '' && result === null)
    // Show the canvas at its CSS-pixel size; the bitmap is drawn at `scale`.
    if (result) canvas.style.setProperty('inline-size', `${result.width}px`)
  }, [
    deferredCode,
    language,
    theme,
    padding,
    fontSize,
    lineNumbers,
    chrome,
    title,
  ])

  const canCopy =
    hydrated &&
    typeof ClipboardItem !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function'
  const ready = !tooLong && !empty && layout !== null

  /** Redraws from the live (not deferred) code so the file matches the editor. */
  function freshCanvas(): HTMLCanvasElement | null {
    const canvas = canvasRef.current
    if (!canvas || tooLong) return null
    return renderCodeImage(canvas, { ...options, code }) ? canvas : null
  }

  async function download() {
    setMessage(null)
    const canvas = freshCanvas()
    const blob = canvas && (await canvasToPng(canvas))
    if (blob) downloadBlob(blob, `${fileStem(title)}.png`)
    else setMessage({ key: 'saveFailed', error: true })
  }

  async function copyImage() {
    setMessage(null)
    const canvas = freshCanvas()
    if (!canvas) return
    try {
      // A promise inside ClipboardItem keeps Safari's user-gesture check happy.
      const png = canvasToPng(canvas).then((blob) => {
        if (!blob) throw new Error('encode')
        return blob
      })
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      setMessage({ key: 'copied', error: false })
    } catch {
      setMessage({ key: 'copyFailed', error: true })
    }
  }

  const limits = {
    chars: fmt(locale, MAX_CODE_CHARS),
    lines: fmt(locale, MAX_CODE_LINES),
  }
  const problem: CodeKey | null = tooLong
    ? 'tooLong'
    : empty
      ? 'empty'
      : tooBig
        ? 'tooBig'
        : null

  return (
    <div className="tool-cols">
      <div>
        <div className="field">
          <label htmlFor={`${id}-code`}>{c(locale, 'code')}</label>
          <textarea
            id={`${id}-code`}
            className="mono"
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            value={code}
            aria-describedby={`${id}-code-hint ${id}-msg`}
            aria-invalid={tooLong}
            onChange={(e) => setCode(e.target.value)}
          />
          <p id={`${id}-code-hint`} className="hint">
            {c(locale, 'codeHint', limits)}
          </p>
        </div>
        <div className="tool-bar">
          <button
            type="button"
            className="button-outline small"
            onClick={() => {
              setCode(CODE_SAMPLE)
              setLanguage('javascript')
              setTitle('orders.js')
            }}
          >
            {c(locale, 'sample')}
          </button>
          <button
            type="button"
            className="button-outline small"
            onClick={() => setCode('')}
          >
            {c(locale, 'clear')}
          </button>
        </div>
        <div className="field">
          <label htmlFor={`${id}-lang`}>{c(locale, 'language')}</label>
          <select
            id={`${id}-lang`}
            value={language}
            aria-describedby={`${id}-lang-hint`}
            onChange={(e) => setLanguage(e.target.value as LanguageId)}
          >
            {CODE_LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.id === 'plain' ? c(locale, 'plain') : l.label}
              </option>
            ))}
          </select>
          <p id={`${id}-lang-hint`} className="hint">
            {c(locale, 'languageHint')}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-title`}>{c(locale, 'windowTitle')}</label>
          <input
            id={`${id}-title`}
            dir="ltr"
            value={title}
            maxLength={80}
            aria-describedby={`${id}-title-hint`}
            onChange={(e) => setTitle(e.target.value)}
          />
          <p id={`${id}-title-hint`} className="hint">
            {c(locale, 'windowTitleHint')}
          </p>
        </div>
        <Segmented
          legend={c(locale, 'theme')}
          value={theme}
          onChange={setTheme}
          options={CODE_THEMES.map((t) => ({
            value: t.id,
            label: c(locale, t.id),
          }))}
        />
        <details className="code-image-style">
          <summary>{c(locale, 'style')}</summary>
          <div className="field">
            <label htmlFor={`${id}-pad`}>
              {c(locale, 'padding', { value: padding })}
            </label>
            <input
              id={`${id}-pad`}
              type="range"
              min={0}
              max={120}
              step={8}
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-font`}>
              {c(locale, 'fontSize', { value: fontSize })}
            </label>
            <input
              id={`${id}-font`}
              type="range"
              min={11}
              max={26}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
            />
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={lineNumbers}
              onChange={(e) => setLineNumbers(e.target.checked)}
            />
            {c(locale, 'lineNumbers')}
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={chrome}
              onChange={(e) => setChrome(e.target.checked)}
            />
            {c(locale, 'chrome')}
          </label>
        </details>
      </div>

      <div>
        <div className="tool-bar">
          <h2 className="grow code-image-heading">{c(locale, 'preview')}</h2>
          {canCopy && (
            <button
              type="button"
              className="button-outline small"
              disabled={!ready}
              onClick={() => void copyImage()}
            >
              {c(locale, 'copyImage')}
            </button>
          )}
          <button
            type="button"
            className="button small"
            disabled={!ready}
            onClick={() => void download()}
          >
            {c(locale, 'download')}
          </button>
        </div>
        {layout && ready && (
          <p className="hint">
            {c(locale, 'size', {
              width: fmt(locale, layout.width),
              height: fmt(locale, layout.height),
              scale: layout.scale,
              pw: fmt(locale, Math.round(layout.width * layout.scale)),
              ph: fmt(locale, Math.round(layout.height * layout.scale)),
            })}
          </p>
        )}
        <div className="preview-box code-image-preview">
          <canvas
            ref={canvasRef}
            className={ready ? undefined : 'code-image-hidden'}
          >
            {c(locale, 'previewLabel')}
          </canvas>
        </div>
        <div id={`${id}-msg`} aria-live="polite">
          {problem && (
            <p
              className={problem === 'empty' ? 'status' : 'error'}
              role={problem === 'empty' ? undefined : 'alert'}
            >
              {c(locale, problem, limits)}
            </p>
          )}
          {message && (
            <p
              className={message.error ? 'error' : 'status'}
              role={message.error ? 'alert' : undefined}
            >
              {c(locale, message.key)}
            </p>
          )}
          {hydrated && !canCopy && (
            <p className="hint">{c(locale, 'noCopy')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
