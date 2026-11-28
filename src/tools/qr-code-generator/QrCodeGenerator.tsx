import QRCode from 'qrcode'
import { useId, useState } from 'react'
import { t, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'

const MAX_CHARS = 1000
const QUIET_ZONE = 4

interface Matrix {
  size: number
  path: string
}

/** Returns null when the text cannot fit in a QR code. */
function buildMatrix(text: string): Matrix | null {
  try {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: 'M' })
    let path = ''
    for (let y = 0; y < modules.size; y++)
      for (let x = 0; x < modules.size; x++)
        if (modules.get(y, x))
          path += `M${x + QUIET_ZONE} ${y + QUIET_ZONE}h1v1h-1z`
    return { size: modules.size + QUIET_ZONE * 2, path }
  } catch {
    return null
  }
}

function svgMarkup({ size, path }: Matrix): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`
}

function downloadPng(matrix: Matrix) {
  const scale = Math.ceil(1024 / matrix.size)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = matrix.size * scale
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.fillStyle = '#000'
  ctx.fill(new Path2D(matrix.path))
  canvas.toBlob(
    (blob) => blob && downloadBlob(blob, 'qr-code.png'),
    'image/png',
  )
}

export default function QrCodeGenerator({ locale }: { locale: Locale }) {
  const id = useId()
  const [text, setText] = useState('')
  const tooLong = text.length > MAX_CHARS
  const matrix = text && !tooLong ? buildMatrix(text) : null
  const error = tooLong || (text !== '' && !matrix)

  return (
    <div className="qr-layout">
      <div>
        <div className="field">
          <label htmlFor={`${id}-text`}>{t(locale, 'qrInputLabel')}</label>
          <textarea
            id={`${id}-text`}
            value={text}
            dir="auto"
            aria-describedby={`${id}-count ${id}-msg`}
            aria-invalid={error}
            onChange={(e) => setText(e.target.value)}
          />
          <p id={`${id}-count`} className="hint">
            {t(locale, 'qrCharCount', { count: text.length, max: MAX_CHARS })}
          </p>
        </div>
        <div id={`${id}-msg`} aria-live="polite">
          {error && (
            <p className="error" role="alert">
              {t(locale, 'qrTooLong', { max: MAX_CHARS })}
            </p>
          )}
          {!text && <p className="status">{t(locale, 'qrEmpty')}</p>}
        </div>
        {matrix && (
          <div className="actions">
            <button
              type="button"
              className="button"
              onClick={() =>
                downloadBlob(
                  new Blob([svgMarkup(matrix)], { type: 'image/svg+xml' }),
                  'qr-code.svg',
                )
              }
            >
              {t(locale, 'qrDownloadSvg')}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => downloadPng(matrix)}
            >
              {t(locale, 'qrDownloadPng')}
            </button>
          </div>
        )}
      </div>
      <div className="qr-preview">
        {matrix && (
          <svg
            role="img"
            aria-label={t(locale, 'qrPreviewLabel')}
            viewBox={`0 0 ${matrix.size} ${matrix.size}`}
            width="100%"
            height="100%"
            shapeRendering="crispEdges"
          >
            <rect width="100%" height="100%" fill="#fff" />
            <path d={matrix.path} fill="#000" />
          </svg>
        )}
      </div>
    </div>
  )
}
