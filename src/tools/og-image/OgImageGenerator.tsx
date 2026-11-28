import { useDeferredValue, useEffect, useId, useRef, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { loadIconFile } from '../favicon-generator/load.ts'
import { CopyButton, FileDrop, Segmented } from '../kit.tsx'
import {
  buildOgTags,
  canvasToPng,
  OG_SIZES,
  OG_THEMES,
  renderOgImage,
  textDirection,
  type OgSizeId,
  type OgThemeId,
} from './canvasArt.ts'
import { o, SAMPLE, type OgKey } from './strings.ts'

const LIMITS = { title: 200, subtitle: 300, eyebrow: 60, site: 80 }

export default function OgImageGenerator({ locale }: { locale: Locale }) {
  const id = useId()
  const sample = SAMPLE[locale]
  const [title, setTitle] = useState(sample.title)
  const [subtitle, setSubtitle] = useState(sample.subtitle)
  const [eyebrow, setEyebrow] = useState(sample.eyebrow)
  const [site, setSite] = useState('example.com')
  const [theme, setTheme] = useState<OgThemeId>('ink')
  const [size, setSize] = useState<OgSizeId>('og')
  const [logo, setLogo] = useState<{
    image: HTMLImageElement
    url: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const dTitle = useDeferredValue(title)
  const dSubtitle = useDeferredValue(subtitle)
  const dEyebrow = useDeferredValue(eyebrow)
  const dSite = useDeferredValue(site)
  const chosen = OG_SIZES.find((s) => s.id === size) ?? OG_SIZES[0]!

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderOgImage(canvas, {
      title: dTitle,
      subtitle: dSubtitle,
      eyebrow: dEyebrow,
      site: dSite,
      theme,
      size,
      logo: logo?.image ?? null,
    })
  }, [dTitle, dSubtitle, dEyebrow, dSite, theme, size, logo])

  useEffect(() => {
    if (!logo) return
    return () => URL.revokeObjectURL(logo.url)
  }, [logo])

  async function onLogo(file: File) {
    setError(null)
    const loaded = await loadIconFile(file)
    if (loaded.ok) return setLogo({ image: loaded.image, url: loaded.url })
    const reason: OgKey =
      loaded.error === 'unsupported'
        ? 'errUnsupported'
        : loaded.error === 'tooLarge' || loaded.error === 'tooManyPixels'
          ? 'errTooLarge'
          : 'errOther'
    setError(o(locale, 'errLogo', { reason: o(locale, reason) }))
  }

  async function download() {
    const canvas = canvasRef.current
    if (!canvas) return
    // Draw the latest text, not the deferred copy, before saving.
    renderOgImage(canvas, {
      title,
      subtitle,
      eyebrow,
      site,
      theme,
      size,
      logo: logo?.image ?? null,
    })
    const blob = await canvasToPng(canvas)
    if (blob) downloadBlob(blob, 'og-image.png')
    else setError(o(locale, 'errDownload'))
  }

  const tags = buildOgTags({
    title,
    subtitle,
    site,
    width: chosen.width,
    height: chosen.height,
  })
  const rtl = textDirection(`${title}${subtitle}${eyebrow}`) === 'rtl'

  return (
    <div>
      <div className="tool-cols">
        <div>
          <div className="field">
            <label htmlFor={`${id}-title`}>{o(locale, 'title')}</label>
            <textarea
              id={`${id}-title`}
              rows={2}
              dir="auto"
              value={title}
              maxLength={LIMITS.title}
              aria-describedby={`${id}-title-hint`}
              onChange={(e) => setTitle(e.target.value)}
            />
            <p id={`${id}-title-hint`} className="hint">
              {o(locale, 'titleHint')}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-sub`}>{o(locale, 'subtitle')}</label>
            <textarea
              id={`${id}-sub`}
              rows={3}
              dir="auto"
              value={subtitle}
              maxLength={LIMITS.subtitle}
              aria-describedby={`${id}-sub-hint`}
              onChange={(e) => setSubtitle(e.target.value)}
            />
            <p id={`${id}-sub-hint`} className="hint">
              {o(locale, 'subtitleHint')}
            </p>
          </div>
          <div className="field">
            <label htmlFor={`${id}-site`}>{o(locale, 'site')}</label>
            <input
              id={`${id}-site`}
              dir="ltr"
              value={site}
              maxLength={LIMITS.site}
              aria-describedby={`${id}-site-hint`}
              onChange={(e) => setSite(e.target.value)}
            />
            <p id={`${id}-site-hint`} className="hint">
              {o(locale, 'siteHint')}
            </p>
          </div>
          <Segmented
            legend={o(locale, 'theme')}
            value={theme}
            onChange={setTheme}
            options={OG_THEMES.map((t) => ({
              value: t.id,
              label: o(locale, t.id),
            }))}
          />
          <div className="og-image-gap" />
          <Segmented
            legend={o(locale, 'size')}
            value={size}
            onChange={setSize}
            options={OG_SIZES.map((s) => ({
              value: s.id,
              label: o(locale, s.id),
            }))}
          />
          <details className="og-image-extras">
            <summary>{o(locale, 'extras')}</summary>
            <div className="field">
              <label htmlFor={`${id}-eyebrow`}>{o(locale, 'eyebrow')}</label>
              <input
                id={`${id}-eyebrow`}
                dir="auto"
                value={eyebrow}
                maxLength={LIMITS.eyebrow}
                aria-describedby={`${id}-eyebrow-hint`}
                onChange={(e) => setEyebrow(e.target.value)}
              />
              <p id={`${id}-eyebrow-hint`} className="hint">
                {o(locale, 'eyebrowHint')}
              </p>
            </div>
            <FileDrop
              locale={locale}
              accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
              label={o(locale, 'logo')}
              onFile={(file) => void onLogo(file)}
            />
            <p className="hint">{o(locale, 'logoHint')}</p>
            {logo && (
              <button
                type="button"
                className="button-outline small"
                onClick={() => setLogo(null)}
              >
                {o(locale, 'removeLogo')}
              </button>
            )}
          </details>
          <div aria-live="polite">
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className="tool-bar">
            <h2 className="grow og-image-heading">{o(locale, 'preview')}</h2>
            <button
              type="button"
              className="button"
              onClick={() => void download()}
            >
              {o(locale, 'download')}
            </button>
          </div>
          <p className="hint">
            {o(locale, 'dimensions', {
              width: chosen.width,
              height: chosen.height,
            })}
          </p>
          <div className="preview-box og-image-preview">
            <canvas ref={canvasRef} width={chosen.width} height={chosen.height}>
              {o(locale, 'previewLabel', { title })}
            </canvas>
          </div>
          <p className="status" aria-live="polite">
            {rtl ? o(locale, 'rtlNote') : ''}
          </p>
        </div>
      </div>

      <div className="tool-group">
        <div className="tool-bar">
          <h2 className="grow og-image-heading">{o(locale, 'tags')}</h2>
          <CopyButton
            locale={locale}
            text={tags}
            label={o(locale, 'copyTags')}
          />
        </div>
        <p className="hint">{o(locale, 'tagsHint')}</p>
        <pre className="code-out wrap" dir="ltr">
          {tags}
        </pre>
      </div>
    </div>
  )
}
