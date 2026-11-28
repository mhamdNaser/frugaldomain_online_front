import {
  useDeferredValue,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { useHydrated } from '../../pages/account/useSearchParam.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import { MAX_PNG, MIN_PNG, svgToPng } from './rasterise.ts'
import { s, type SvgKey } from './strings.ts'
import {
  MAX_SVG_BYTES,
  optimiseSvg,
  toAndroidVector,
  toComponentName,
  toCssBackground,
  toDataUri,
  toFlutter,
  toJsx,
  toPathsOnly,
  toReactNative,
  toVue,
  type AndroidWarning,
  type Converted,
  type NoteKey,
  type SvgError,
} from './svgTools.ts'

export const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="48" height="48">
  <!-- exported from a drawing app -->
  <metadata>Created with a drawing application</metadata>
  <g inkscape:label="Layer 1" inkscape:groupmode="layer">
    <circle cx="24.0000000" cy="24.00000" r="20.000000" fill="#2563eb"/>
    <path d="M16.00000 24.5000000 L21.500000 30.00000 L33.0000 17.50000" fill="none" stroke="#ffffff" stroke-width="3.00000" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`

type Format =
  | 'svg'
  | 'jsx'
  | 'tsx'
  | 'vue'
  | 'native'
  | 'flutter'
  | 'android'
  | 'paths'
  | 'datauri'
  | 'css'

const FORMATS: { value: Format; key: SvgKey; ext: string }[] = [
  { value: 'svg', key: 'outSvg', ext: 'svg' },
  { value: 'jsx', key: 'outJsx', ext: 'jsx' },
  { value: 'tsx', key: 'outTsx', ext: 'tsx' },
  { value: 'vue', key: 'outVue', ext: 'vue' },
  { value: 'native', key: 'outNative', ext: 'jsx' },
  { value: 'flutter', key: 'outFlutter', ext: 'dart' },
  { value: 'android', key: 'outAndroid', ext: 'xml' },
  { value: 'paths', key: 'outPaths', ext: 'svg' },
  { value: 'datauri', key: 'outDataUri', ext: 'txt' },
  { value: 'css', key: 'outCss', ext: 'css' },
]

type Backdrop = 'checker' | 'light' | 'dark'

const ERRORS: Record<SvgError, SvgKey> = {
  empty: 'errEmpty',
  tooLarge: 'errTooLarge',
  entity: 'errEntity',
  invalid: 'errInvalid',
  notSvg: 'errNotSvg',
}

const NOTES: Record<NoteKey, SvgKey> = {
  unsafe: 'noteUnsafe',
  comments: 'noteComments',
  metadata: 'noteMetadata',
  editor: 'noteEditor',
  emptyGroups: 'noteEmptyGroups',
  viewBoxAdded: 'noteViewBoxAdded',
  dimensionsRemoved: 'noteDimensionsRemoved',
}

const PNG_PRESETS = [32, 64, 128, 256, 512, 1024]

function warningText(locale: Locale, warning: AndroidWarning): string {
  if (warning.key === 'unsupported')
    return s(locale, 'warnUnsupported', { tag: warning.tag })
  return s(
    locale,
    warning.key === 'gradient' ? 'warnGradient' : 'warnGroupTransform',
  )
}

export default function SvgToolkit({ locale }: { locale: Locale }) {
  const id = useId()
  const hydrated = useHydrated()
  const [source, setSource] = useState(SAMPLE)
  const [name, setName] = useState('Icon')
  const [precision, setPrecision] = useState(2)
  const [stripIds, setStripIds] = useState(false)
  const [stripDimensions, setStripDimensions] = useState(false)
  const [dropTitle, setDropTitle] = useState(false)
  const [format, setFormat] = useState<Format>('svg')
  const [backdrop, setBackdrop] = useState<Backdrop>('checker')
  const [fileError, setFileError] = useState<SvgKey | null>(null)
  const [pngWidth, setPngWidth] = useState('512')
  const [pngState, setPngState] = useState<'idle' | 'busy' | SvgKey>('idle')
  const previewRef = useRef<HTMLImageElement>(null)

  const deferred = useDeferredValue(source)
  const componentName = toComponentName(name)

  // DOMParser exists only in the browser, so nothing is parsed in the prerender.
  const result = useMemo(
    () =>
      hydrated
        ? optimiseSvg(deferred, {
            precision,
            stripIds,
            stripDimensions,
            keepTitle: !dropTitle,
          })
        : null,
    [hydrated, deferred, precision, stripIds, stripDimensions, dropTitle],
  )

  const output = useMemo((): {
    code: string
    warnings: AndroidWarning[]
  } | null => {
    if (!result?.ok) return null
    const svg = result.svg
    const pick = (
      converted: Converted & { androidWarnings?: AndroidWarning[] },
    ) =>
      converted.ok
        ? { code: converted.code, warnings: converted.androidWarnings ?? [] }
        : null
    switch (format) {
      case 'svg':
        return { code: svg, warnings: [] }
      case 'jsx':
        return pick(toJsx(svg, { name: componentName }))
      case 'tsx':
        return pick(toJsx(svg, { name: componentName, typescript: true }))
      case 'vue':
        return pick(toVue(svg, { name: componentName }))
      case 'native':
        return pick(toReactNative(svg, { name: componentName }))
      case 'flutter':
        return pick(toFlutter(svg, { name: componentName }))
      case 'android':
        return pick(toAndroidVector(svg))
      case 'paths':
        return pick(toPathsOnly(svg, { precision }))
      case 'datauri':
        return { code: toDataUri(svg), warnings: [] }
      case 'css':
        return { code: toCssBackground(svg), warnings: [] }
    }
  }, [result, format, componentName, precision])

  // The preview is an <img> fed by a blob: URL: scripts in an image never run.
  useEffect(() => {
    const img = previewRef.current
    if (!img || !result?.ok) return
    const url = URL.createObjectURL(
      new Blob([result.svg], { type: 'image/svg+xml' }),
    )
    img.src = url
    return () => URL.revokeObjectURL(url)
  }, [result])

  async function openFile(file: File) {
    setFileError(null)
    const isSvg = file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)
    if (!isSvg) return setFileError('errNotFile')
    if (file.size > MAX_SVG_BYTES) return setFileError('errTooLarge')
    setSource(await file.text())
    setName(toComponentName(file.name.replace(/\.svg$/i, '')))
  }

  async function exportPng() {
    if (!result?.ok) return
    const width = Number(pngWidth)
    if (!Number.isInteger(width) || width < MIN_PNG || width > MAX_PNG)
      return setPngState('pngBadWidth')
    setPngState('busy')
    try {
      const blob = await svgToPng(result.svg, width)
      downloadBlob(blob, `${componentName}-${width}.png`)
      setPngState('idle')
    } catch {
      setPngState('pngFailed')
    }
  }

  const ext = FORMATS.find((f) => f.value === format)?.ext ?? 'txt'
  const fileName = `${componentName}.${ext}`
  const saving =
    result?.ok && result.before > 0
      ? Math.max(0, Math.round((1 - result.after / result.before) * 100))
      : null
  const error =
    fileError ?? (result && !result.ok ? ERRORS[result.error] : null)

  return (
    <div>
      <div className="tool-cols">
        <div>
          <FileDrop
            locale={locale}
            accept=".svg,image/svg+xml"
            label={s(locale, 'openFile')}
            onFile={(file) => void openFile(file)}
          />
          <div className="field">
            <label htmlFor={`${id}-src`}>{s(locale, 'inputLabel')}</label>
            <textarea
              id={`${id}-src`}
              className="mono"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              value={source}
              aria-describedby={`${id}-src-hint ${id}-msg`}
              aria-invalid={error !== null && error !== 'errEmpty'}
              onChange={(e) => {
                setFileError(null)
                setSource(e.target.value)
              }}
            />
            <p id={`${id}-src-hint`} className="hint">
              {s(locale, 'inputHint')}
            </p>
          </div>
          <div className="tool-bar">
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setFileError(null)
                setSource(SAMPLE)
                setName('Icon')
              }}
            >
              {s(locale, 'sample')}
            </button>
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setFileError(null)
                setSource('')
              }}
            >
              {s(locale, 'clear')}
            </button>
          </div>

          <div className="field">
            <label htmlFor={`${id}-name`}>{s(locale, 'componentName')}</label>
            <input
              id={`${id}-name`}
              dir="ltr"
              value={name}
              maxLength={80}
              aria-describedby={`${id}-name-hint`}
              onChange={(e) => setName(e.target.value)}
            />
            <p id={`${id}-name-hint`} className="hint">
              {s(locale, 'componentHint', { name: componentName })}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-prec`}>
              {s(locale, 'precision', { count: precision })}
            </label>
            <input
              id={`${id}-prec`}
              type="range"
              min={0}
              max={4}
              value={precision}
              aria-describedby={`${id}-prec-hint`}
              onChange={(e) => setPrecision(Number(e.target.value))}
            />
            <p id={`${id}-prec-hint`} className="hint">
              {s(locale, 'precisionHint')}
            </p>
          </div>
          <details>
            <summary>{s(locale, 'moreOptions')}</summary>
            <label className="check">
              <input
                type="checkbox"
                checked={stripIds}
                onChange={(e) => setStripIds(e.target.checked)}
              />
              {s(locale, 'stripIds')}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={stripDimensions}
                onChange={(e) => setStripDimensions(e.target.checked)}
              />
              {s(locale, 'stripDimensions')}
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={dropTitle}
                onChange={(e) => setDropTitle(e.target.checked)}
              />
              {s(locale, 'dropTitle')}
            </label>
          </details>
        </div>

        <div>
          <h2 className="svg-toolkit-heading">{s(locale, 'preview')}</h2>
          <Segmented
            legend={s(locale, 'backdrop')}
            value={backdrop}
            onChange={setBackdrop}
            options={[
              { value: 'checker', label: s(locale, 'backChecker') },
              { value: 'light', label: s(locale, 'backLight') },
              { value: 'dark', label: s(locale, 'backDark') },
            ]}
          />
          <div
            className={`preview-box svg-toolkit-preview svg-toolkit-${backdrop}`}
          >
            {result?.ok && (
              <img ref={previewRef} alt={s(locale, 'previewAlt')} />
            )}
          </div>
          <p className="notice">{s(locale, 'safety')}</p>

          <div id={`${id}-msg`} aria-live="polite">
            {error && error !== 'errEmpty' ? (
              <p className="error" role="alert">
                {s(locale, error)}
                {result && !result.ok && result.detail && (
                  <>
                    {' '}
                    <code dir="ltr">{result.detail}</code>
                  </>
                )}
              </p>
            ) : !result || !result.ok ? (
              <p className="status">
                {s(locale, hydrated ? 'waiting' : 'working')}
              </p>
            ) : null}
            {result?.ok && (
              <>
                <div className="stat-row">
                  <div>
                    <strong>{formatBytes(locale, result.before)}</strong>
                    <span>{s(locale, 'original')}</span>
                  </div>
                  <div>
                    <strong>{formatBytes(locale, result.after)}</strong>
                    <span>{s(locale, 'optimised')}</span>
                  </div>
                  <div>
                    <strong>
                      {new Intl.NumberFormat(locale, {
                        style: 'percent',
                      }).format((saving ?? 0) / 100)}
                    </strong>
                    <span>{s(locale, 'saving')}</span>
                  </div>
                </div>
                {result.notes.length > 0 && (
                  <ul
                    className="chip-list"
                    aria-label={s(locale, 'notesLabel')}
                  >
                    {result.notes.map((note) => (
                      <li key={note.key} className="tag">
                        {s(locale, NOTES[note.key], { count: note.count })}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>

          <h3 className="svg-toolkit-heading">{s(locale, 'pngTitle')}</h3>
          <div className="field">
            <label htmlFor={`${id}-png`}>{s(locale, 'pngWidth')}</label>
            <input
              id={`${id}-png`}
              type="number"
              inputMode="numeric"
              dir="ltr"
              min={MIN_PNG}
              max={MAX_PNG}
              value={pngWidth}
              aria-describedby={`${id}-png-hint ${id}-png-msg`}
              onChange={(e) => {
                setPngWidth(e.target.value)
                setPngState('idle')
              }}
            />
            <p id={`${id}-png-hint`} className="hint">
              {s(locale, 'pngHint')}
            </p>
          </div>
          <ul className="chip-list">
            {PNG_PRESETS.map((size) => (
              <li key={size}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={pngWidth === String(size)}
                  onClick={() => {
                    setPngWidth(String(size))
                    setPngState('idle')
                  }}
                >
                  {size}
                </button>
              </li>
            ))}
          </ul>
          <div className="tool-bar">
            <button
              type="button"
              className="button secondary"
              disabled={!result?.ok || pngState === 'busy'}
              onClick={() => void exportPng()}
            >
              {pngState === 'busy'
                ? s(locale, 'working')
                : s(locale, 'downloadPng')}
            </button>
          </div>
          <div id={`${id}-png-msg`} aria-live="polite">
            {pngState !== 'idle' && pngState !== 'busy' && (
              <p className="error" role="alert">
                {s(locale, pngState)}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="tool-group">
        <Segmented
          legend={s(locale, 'output')}
          value={format}
          onChange={setFormat}
          options={FORMATS.map((f) => ({
            value: f.value,
            label: s(locale, f.key),
          }))}
        />
        {output && output.warnings.length > 0 && (
          <ul className="issue-list">
            {output.warnings.map((warning) => (
              <li key={warningText(locale, warning)} className="warn">
                {warningText(locale, warning)}
              </li>
            ))}
          </ul>
        )}
        <div className="tool-bar">
          <span className="grow hint" dir="ltr">
            {output
              ? `${fileName} · ${formatBytes(locale, new Blob([output.code]).size)}`
              : ''}
          </span>
          <CopyButton
            locale={locale}
            text={output?.code ?? ''}
            label={s(locale, 'copyCode')}
            disabled={!output}
          />
          <button
            type="button"
            className="button small"
            disabled={!output}
            onClick={() =>
              output &&
              downloadBlob(
                new Blob([output.code], {
                  type:
                    format === 'svg' || format === 'paths'
                      ? 'image/svg+xml'
                      : 'text/plain;charset=utf-8',
                }),
                fileName,
              )
            }
          >
            {s(locale, 'download', { file: fileName })}
          </button>
        </div>
        <pre
          className={format === 'datauri' ? 'code-out wrap' : 'code-out'}
          dir="ltr"
          aria-label={s(locale, 'generated')}
        >
          {output?.code ?? ''}
        </pre>
      </div>
    </div>
  )
}
