import { useEffect, useId, useState, type FormEvent } from 'react'
import { formatBytes, t, type Locale } from '../../i18n.ts'
import type { CompressRequest, CompressResponse } from './compress.worker.ts'
import { downloadBlob } from '../download.ts'
import {
  checkImageFile,
  MAX_BYTES,
  MAX_PIXELS,
  outputName,
  type OutputMime,
} from './imageFile.ts'

type ErrorKey =
  | 'imgErrUnsupported'
  | 'imgErrTooLarge'
  | 'imgErrTooManyPixels'
  | 'imgErrFailed'
  | 'imgErrNoSupport'

const checkErrors = {
  unsupported: 'imgErrUnsupported',
  tooLarge: 'imgErrTooLarge',
  tooManyPixels: 'imgErrTooManyPixels',
} as const
const workerErrors = {
  noSupport: 'imgErrNoSupport',
  failed: 'imgErrFailed',
} as const

const maxMb = MAX_BYTES / 1024 / 1024
const maxMp = MAX_PIXELS / 1_000_000

function runWorker(request: CompressRequest): Promise<CompressResponse> {
  return new Promise((resolve) => {
    const worker = new Worker(
      new URL('./compress.worker.ts', import.meta.url),
      {
        type: 'module',
      },
    )
    const finish = (response: CompressResponse) => {
      worker.terminate()
      resolve(response)
    }
    worker.onmessage = (e: MessageEvent<CompressResponse>) => finish(e.data)
    worker.onerror = () => finish({ ok: false, error: 'failed' })
    worker.postMessage(request)
  })
}

export default function ImageCompressor({ locale }: { locale: Locale }) {
  const id = useId()
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<ErrorKey | null>(null)
  const [working, setWorking] = useState(false)
  const [type, setType] = useState<OutputMime>('image/webp')
  const [quality, setQuality] = useState(75)
  const [maxWidth, setMaxWidth] = useState('')
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null)

  // Free the preview URL whenever the result changes or the tool unmounts.
  useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url)
    },
    [result],
  )

  async function onFileChange(selected: File | undefined) {
    setResult(null)
    setError(null)
    setFile(null)
    if (!selected) return
    const check = await checkImageFile(selected)
    if (check.ok) setFile(selected)
    else setError(checkErrors[check.error])
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!file || working) return
    setWorking(true)
    setError(null)
    const width = Number.parseInt(maxWidth, 10)
    const response = await runWorker({
      file,
      type,
      quality: quality / 100,
      maxWidth: Number.isFinite(width) && width > 0 ? width : null,
    })
    setWorking(false)
    if (response.ok)
      setResult({
        blob: response.blob,
        url: URL.createObjectURL(response.blob),
      })
    else setError(workerErrors[response.error])
  }

  const change =
    file && result ? Math.round((1 - result.blob.size / file.size) * 100) : 0

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-file`}>{t(locale, 'imgChoose')}</label>
        <input
          id={`${id}-file`}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-describedby={`${id}-hint ${id}-msg`}
          onChange={(e) => void onFileChange(e.target.files?.[0])}
        />
        <p id={`${id}-hint`} className="hint">
          {t(locale, 'imgHint', { maxMb })}
        </p>
      </div>

      <div className="field">
        <label htmlFor={`${id}-type`}>{t(locale, 'imgFormat')}</label>
        <select
          id={`${id}-type`}
          value={type}
          onChange={(e) => setType(e.target.value as OutputMime)}
        >
          <option value="image/webp">WebP</option>
          <option value="image/jpeg">JPEG</option>
        </select>
      </div>

      <div className="field">
        <label htmlFor={`${id}-quality`}>
          {t(locale, 'imgQuality')}: {quality}%
        </label>
        <input
          id={`${id}-quality`}
          type="range"
          min={10}
          max={100}
          step={5}
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
        />
      </div>

      <div className="field">
        <label htmlFor={`${id}-width`}>{t(locale, 'imgMaxWidth')}</label>
        <input
          id={`${id}-width`}
          type="number"
          inputMode="numeric"
          min={1}
          max={20000}
          value={maxWidth}
          onChange={(e) => setMaxWidth(e.target.value)}
        />
      </div>

      <div className="actions">
        <button className="button" type="submit" disabled={!file || working}>
          {working ? t(locale, 'imgWorking') : t(locale, 'imgCompress')}
        </button>
      </div>

      <div id={`${id}-msg`} aria-live="polite">
        {error && (
          <p className="error" role="alert">
            {t(locale, error, { maxMb, maxMp })}
          </p>
        )}
        {!error && !file && <p className="status">{t(locale, 'imgEmpty')}</p>}
        {file && result && (
          <>
            <p>
              {t(locale, 'imgResult', {
                before: formatBytes(locale, file.size),
                after: formatBytes(locale, result.blob.size),
                change: `${change > 0 ? '−' : '+'}${Math.abs(change)}%`,
              })}
            </p>
            {change <= 0 && <p className="status">{t(locale, 'imgBigger')}</p>}
            <button
              type="button"
              className="button secondary"
              onClick={() =>
                downloadBlob(result.blob, outputName(file.name, type))
              }
            >
              {t(locale, 'imgDownload')}
            </button>
          </>
        )}
      </div>
    </form>
  )
}
