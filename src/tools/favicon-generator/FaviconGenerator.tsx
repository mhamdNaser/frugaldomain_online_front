import { useEffect, useId, useRef, useState } from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import { encodeIco } from './ico.ts'
import { loadIconFile, type LoadError } from './load.ts'
import {
  buildManifest,
  buildReadme,
  buildSnippet,
  ICO_SIZES,
  OUTPUTS,
  type IconOutput,
} from './pack.ts'
import {
  canvasPng,
  drawIcon,
  renderIcon,
  type DrawOptions,
  type IconSource,
} from './render.ts'
import { f, type FavKey } from './strings.ts'
import { createZip, type ZipEntry } from './zip.ts'

const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="26" fill="#2563eb"/><path d="M34 82V38h46v12H48v8h26v12H48v12z" fill="#fff"/></svg>`

type Mode = 'image' | 'text'
type Bg = 'transparent' | 'white' | 'dark' | 'custom'

const ERRORS: Record<LoadError, FavKey> = {
  unsupported: 'errUnsupported',
  tooLarge: 'errTooLarge',
  tooManyPixels: 'errTooManyPixels',
  svgInvalid: 'errSvgInvalid',
  svgNoSize: 'errSvgNoSize',
  decode: 'errDecode',
}

interface Picked {
  image: HTMLImageElement
  /** null for the built-in sample. */
  name: string | null
  url: string | null
}

async function buildFile(
  output: IconOutput,
  source: IconSource,
  base: Omit<DrawOptions, 'size'>,
): Promise<Uint8Array> {
  const options = {
    ...base,
    opaque: output.opaque ?? false,
    maskable: output.maskable ?? false,
  }
  if (output.kind === 'ico') {
    const images = []
    for (const size of ICO_SIZES)
      images.push({
        size,
        png: await canvasPng(renderIcon(source, { ...options, size })),
      })
    return encodeIco(images)
  }
  return canvasPng(renderIcon(source, { ...options, size: output.size }))
}

const bytes = (data: Uint8Array) => {
  const copy = new Uint8Array(data.length)
  copy.set(data)
  return copy.buffer
}

export default function FaviconGenerator({ locale }: { locale: Locale }) {
  const id = useId()
  const [mode, setMode] = useState<Mode>('image')
  const [picked, setPicked] = useState<Picked | null>(null)
  const [text, setText] = useState('F')
  const [textColor, setTextColor] = useState('#2563eb')
  const [bg, setBg] = useState<Bg>('transparent')
  const [custom, setCustom] = useState('#2563eb')
  const [padding, setPadding] = useState(8)
  const [radius, setRadius] = useState(0)
  const [appName, setAppName] = useState('My site')
  const [shortName, setShortName] = useState('Site')
  const [themeColor, setThemeColor] = useState('#2563eb')
  const [error, setError] = useState<FavKey | null>(null)
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState('')
  const canvases = useRef(new Map<string, HTMLCanvasElement>())
  const urlRef = useRef<string | null>(null)

  const background =
    bg === 'transparent'
      ? 'transparent'
      : bg === 'white'
        ? '#ffffff'
        : bg === 'dark'
          ? '#0b1220'
          : custom

  const source: IconSource | null =
    mode === 'text'
      ? { kind: 'text', text, color: textColor }
      : picked
        ? { kind: 'image', image: picked.image }
        : null
  const base = { background, padding, radius }

  // The sample logo, so the previews are not empty before anything is chosen.
  useEffect(() => {
    let cancelled = false
    const image = new Image()
    image.onload = () => {
      if (!cancelled)
        setPicked((current) => current ?? { image, name: null, url: null })
    }
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(PLACEHOLDER_SVG)}`
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  // Repaint every preview from scratch whenever an input changes.
  const image = picked?.image
  useEffect(() => {
    const src: IconSource | null =
      mode === 'text'
        ? { kind: 'text', text, color: textColor }
        : image
          ? { kind: 'image', image }
          : null
    for (const output of OUTPUTS) {
      const canvas = canvases.current.get(output.name)
      if (!canvas) continue
      if (!src) {
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
        continue
      }
      drawIcon(canvas, src, {
        size: output.size,
        background,
        padding,
        radius,
        opaque: output.opaque,
        maskable: output.maskable,
      })
    }
  }, [mode, text, textColor, image, background, padding, radius])

  async function onFile(file: File) {
    setError(null)
    setStatus('')
    const loaded = await loadIconFile(file)
    if (!loaded.ok) return setError(ERRORS[loaded.error])
    // Free the previous upload only once the new one has decoded.
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = loaded.url
    setPicked({ image: loaded.image, name: file.name, url: loaded.url })
    const stem = file.name.replace(/\.[^.]+$/, '').slice(0, 12)
    if (stem && shortName === 'Site') setShortName(stem)
  }

  const manifest = buildManifest({
    name: appName,
    shortName,
    themeColor,
    background,
  })
  const snippet = buildSnippet(themeColor)

  async function downloadOne(output: IconOutput) {
    if (!source) return
    setError(null)
    try {
      const data = await buildFile(output, source, base)
      downloadBlob(
        new Blob([bytes(data)], {
          type: output.kind === 'ico' ? 'image/x-icon' : 'image/png',
        }),
        output.name,
      )
    } catch {
      setError('errBuild')
    }
  }

  async function downloadAll() {
    if (!source || busy) return
    setBusy(true)
    setError(null)
    setStatus('')
    try {
      const encoder = new TextEncoder()
      const files: ZipEntry[] = []
      for (const output of OUTPUTS)
        files.push({
          name: output.name,
          data: await buildFile(output, source, base),
        })
      files.push(
        { name: 'site.webmanifest', data: encoder.encode(manifest) },
        { name: 'head-snippet.html', data: encoder.encode(`${snippet}\n`) },
        { name: 'README.txt', data: encoder.encode(buildReadme()) },
      )
      const zip = createZip(files, new Date())
      downloadBlob(
        new Blob([bytes(zip)], { type: 'application/zip' }),
        'favicons.zip',
      )
      setStatus(
        f(locale, 'zipReady', { size: formatBytes(locale, zip.length) }),
      )
    } catch {
      setError('errBuild')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="tool-cols">
        <div>
          <Segmented
            legend={f(locale, 'source')}
            value={mode}
            onChange={(value) => {
              setMode(value)
              setError(null)
            }}
            options={[
              { value: 'image', label: f(locale, 'fromImage') },
              { value: 'text', label: f(locale, 'fromText') },
            ]}
          />
          {mode === 'image' ? (
            <div className="favicon-generator-source">
              <FileDrop
                locale={locale}
                accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                label={f(locale, 'chooseImage')}
                onFile={(file) => void onFile(file)}
              />
              <p className="hint">{f(locale, 'imageHint')}</p>
              <p className="hint">
                {f(locale, 'current', {
                  name: picked?.name ?? f(locale, 'placeholder'),
                })}
              </p>
            </div>
          ) : (
            <div className="favicon-generator-source">
              <div className="field">
                <label htmlFor={`${id}-text`}>{f(locale, 'text')}</label>
                <input
                  id={`${id}-text`}
                  value={text}
                  dir="auto"
                  maxLength={16}
                  aria-describedby={`${id}-text-hint`}
                  onChange={(e) => setText(e.target.value)}
                />
                <p id={`${id}-text-hint`} className="hint">
                  {f(locale, 'textHint')}
                </p>
              </div>
              <div className="field">
                <label htmlFor={`${id}-tcolor`}>{f(locale, 'textColor')}</label>
                <input
                  id={`${id}-tcolor`}
                  type="color"
                  value={textColor}
                  onChange={(e) => setTextColor(e.target.value)}
                />
              </div>
            </div>
          )}
          <div aria-live="polite">
            {error && (
              <p className="error" role="alert">
                {f(locale, error)}
              </p>
            )}
          </div>

          <Segmented
            legend={f(locale, 'background')}
            value={bg}
            onChange={setBg}
            options={[
              { value: 'transparent', label: f(locale, 'bgTransparent') },
              { value: 'white', label: f(locale, 'bgWhite') },
              { value: 'dark', label: f(locale, 'bgDark') },
              { value: 'custom', label: f(locale, 'bgCustom') },
            ]}
          />
          <p className="hint">{f(locale, 'bgHint')}</p>
          {bg === 'custom' && (
            <div className="field">
              <label htmlFor={`${id}-bg`}>{f(locale, 'customColor')}</label>
              <input
                id={`${id}-bg`}
                type="color"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
              />
            </div>
          )}
          <div className="field">
            <label htmlFor={`${id}-pad`}>
              {f(locale, 'padding', { value: padding })}
            </label>
            <input
              id={`${id}-pad`}
              type="range"
              min={0}
              max={30}
              value={padding}
              aria-describedby={`${id}-pad-hint`}
              onChange={(e) => setPadding(Number(e.target.value))}
            />
            <p id={`${id}-pad-hint`} className="hint">
              {f(locale, 'paddingHint')}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-rad`}>
              {f(locale, 'radius', { value: radius })}
            </label>
            <input
              id={`${id}-rad`}
              type="range"
              min={0}
              max={50}
              value={radius}
              aria-describedby={`${id}-rad-hint`}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
            <p id={`${id}-rad-hint`} className="hint">
              {f(locale, 'radiusHint')}
            </p>
          </div>

          <details>
            <summary>{f(locale, 'manifest')}</summary>
            <div className="field">
              <label htmlFor={`${id}-app`}>{f(locale, 'appName')}</label>
              <input
                id={`${id}-app`}
                dir="auto"
                value={appName}
                maxLength={80}
                aria-describedby={`${id}-app-hint`}
                onChange={(e) => setAppName(e.target.value)}
              />
              <p id={`${id}-app-hint`} className="hint">
                {f(locale, 'appNameHint')}
              </p>
            </div>
            <div className="field">
              <label htmlFor={`${id}-short`}>{f(locale, 'shortName')}</label>
              <input
                id={`${id}-short`}
                dir="auto"
                value={shortName}
                maxLength={30}
                aria-describedby={`${id}-short-hint`}
                onChange={(e) => setShortName(e.target.value)}
              />
              <p id={`${id}-short-hint`} className="hint">
                {f(locale, 'shortNameHint')}
              </p>
            </div>
            <div className="field">
              <label htmlFor={`${id}-theme`}>{f(locale, 'themeColor')}</label>
              <input
                id={`${id}-theme`}
                type="color"
                value={themeColor}
                aria-describedby={`${id}-theme-hint`}
                onChange={(e) => setThemeColor(e.target.value)}
              />
              <p id={`${id}-theme-hint`} className="hint">
                {f(locale, 'themeHint')}
              </p>
            </div>
          </details>
        </div>

        <div>
          <h2 className="favicon-generator-heading">{f(locale, 'results')}</h2>
          <p className="hint">{f(locale, 'resultsHint')}</p>
          <div className="tool-bar">
            <button
              type="button"
              className="button"
              disabled={!source || busy}
              onClick={() => void downloadAll()}
            >
              {busy ? f(locale, 'packing') : f(locale, 'downloadZip')}
            </button>
          </div>
          <p className="hint">{f(locale, 'zipNote')}</p>
          <p className="status" aria-live="polite">
            {status}
          </p>
          <ul className="favicon-generator-tiles">
            {OUTPUTS.map((output) => (
              <li key={output.name}>
                <canvas
                  ref={(node) => {
                    if (node) canvases.current.set(output.name, node)
                    else canvases.current.delete(output.name)
                  }}
                  width={output.size}
                  height={output.size}
                  className={
                    output.size <= 48
                      ? 'favicon-generator-canvas pixel'
                      : 'favicon-generator-canvas'
                  }
                >
                  {f(locale, 'preview', { file: output.name })}
                </canvas>
                <div>
                  <p className="mono favicon-generator-name" dir="ltr">
                    {output.name}
                  </p>
                  <p className="hint" dir="ltr">
                    {output.kind === 'ico'
                      ? ICO_SIZES.map((s) => `${s}×${s}`).join(', ')
                      : `${output.size}×${output.size}`}
                  </p>
                  <p className="hint">{f(locale, output.note)}</p>
                  <button
                    type="button"
                    className="button-outline small"
                    disabled={!source}
                    aria-label={f(locale, 'downloadOne', { file: output.name })}
                    onClick={() => void downloadOne(output)}
                  >
                    {f(locale, 'downloadOne', { file: '' }).trim()}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="tool-group tool-cols">
        <div>
          <div className="tool-bar">
            <h2 className="grow favicon-generator-heading">
              {f(locale, 'snippet')}
            </h2>
            <CopyButton
              locale={locale}
              text={snippet}
              label={f(locale, 'copySnippet')}
            />
          </div>
          <pre className="code-out" dir="ltr">
            {snippet}
          </pre>
        </div>
        <div>
          <div className="tool-bar">
            <h2 className="grow favicon-generator-heading mono" dir="ltr">
              site.webmanifest
            </h2>
            <CopyButton
              locale={locale}
              text={manifest}
              label={f(locale, 'copyManifest')}
            />
          </div>
          <pre className="code-out" dir="ltr">
            {manifest}
          </pre>
        </div>
      </div>
    </div>
  )
}
