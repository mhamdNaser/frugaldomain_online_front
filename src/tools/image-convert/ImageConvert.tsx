import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { formatBytes, type Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import {
  checkConvertFile,
  convertedName,
  FORMAT_NAME,
  MAX_FILE_BYTES,
  MAX_FILES,
  MAX_PIXELS,
  sizeChange,
  takeFiles,
  type FileCheck,
  type ImageMime,
} from './convert.ts'
import type { ConvertRequest, ConvertResponse } from './convert.worker.ts'
import { s, type ConvertKey } from './strings.ts'

type Item = {
  key: number
  file: File
} & (
  | { status: 'ready' | 'working' }
  | { status: 'invalid'; check: Extract<FileCheck, { ok: false }> }
  | { status: 'failed'; error: 'noSupport' | 'failed' }
  | {
      status: 'done'
      blob: Blob
      url: string
      width: number
      height: number
    }
)

const checkErrors = {
  tooLarge: 'errTooLarge',
  tooManyPixels: 'errTooManyPixels',
  unsupported: 'errUnsupported',
  wrongType: 'errWrongType',
} as const satisfies Record<string, ConvertKey>
const workerErrors = {
  noSupport: 'errNoSupport',
  failed: 'errFailed',
} as const satisfies Record<string, ConvertKey>

const maxMb = MAX_FILE_BYTES / 1024 / 1024
const maxMp = MAX_PIXELS / 1_000_000

/** Convert one file after another in a single worker, reporting each result. */
async function runAll(
  jobs: { key: number; file: File }[],
  to: ImageMime,
  quality: number,
  onResult: (key: number, response: ConvertResponse) => void,
) {
  const worker = new Worker(new URL('./convert.worker.ts', import.meta.url), {
    type: 'module',
  })
  try {
    for (const job of jobs) {
      const response = await new Promise<ConvertResponse>((resolve) => {
        worker.onmessage = (e: MessageEvent<ConvertResponse>) => resolve(e.data)
        worker.onerror = () =>
          resolve({ id: job.key, ok: false, error: 'failed' })
        const request: ConvertRequest = {
          id: job.key,
          file: job.file,
          to,
          quality,
        }
        worker.postMessage(request)
      })
      onResult(job.key, response)
    }
  } finally {
    worker.terminate()
  }
}

export default function ImageConvert({
  from,
  to,
  locale,
}: {
  from: ImageMime
  to: ImageMime
  locale: Locale
}) {
  const id = useId()
  const fromName = FORMAT_NAME[from]
  const toName = FORMAT_NAME[to]
  const lossy = to !== 'image/png'
  const [items, setItems] = useState<Item[]>([])
  const [quality, setQuality] = useState(85)
  const [working, setWorking] = useState(false)
  const [dropped, setDropped] = useState(0)
  const [over, setOver] = useState(false)
  const nextKey = useRef(1)
  const urls = useRef(new Set<string>())

  useEffect(() => {
    const live = urls.current
    return () => live.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const free = (item: Item) => {
    if (item.status === 'done') {
      URL.revokeObjectURL(item.url)
      urls.current.delete(item.url)
    }
  }

  async function addFiles(list: FileList | null) {
    if (!list || working) return
    const { accepted, dropped: extra } = takeFiles(items.length, [...list])
    setDropped(extra)
    const checked = await Promise.all(
      accepted.map(async (file): Promise<Item> => {
        const key = nextKey.current++
        const check = await checkConvertFile(file, from)
        return check.ok
          ? { key, file, status: 'ready' }
          : { key, file, status: 'invalid', check }
      }),
    )
    setItems((prev) => [...prev, ...checked].slice(0, MAX_FILES))
  }

  function remove(key: number) {
    const item = items.find((i) => i.key === key)
    if (item) free(item)
    setItems((prev) => prev.filter((i) => i.key !== key))
  }

  function clear() {
    items.forEach(free)
    setItems([])
    setDropped(0)
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const jobs = items.filter((i) => i.status !== 'invalid')
    if (!jobs.length || working) return
    setWorking(true)
    jobs.forEach(free)
    const keys = new Set(jobs.map((j) => j.key))
    setItems((prev) =>
      prev.map((i) =>
        keys.has(i.key) ? { key: i.key, file: i.file, status: 'working' } : i,
      ),
    )
    await runAll(jobs, to, quality / 100, (key, response) => {
      let url = ''
      if (response.ok) {
        url = URL.createObjectURL(response.blob)
        urls.current.add(url)
      }
      setItems((prev) =>
        prev.map((i): Item => {
          if (i.key !== key) return i
          return response.ok
            ? {
                key,
                file: i.file,
                status: 'done',
                blob: response.blob,
                url,
                width: response.width,
                height: response.height,
              }
            : { key, file: i.file, status: 'failed', error: response.error }
        }),
      )
    })
    setWorking(false)
  }

  const valid = items.filter((i) => i.status !== 'invalid')
  const done = items.filter((i) => i.status === 'done').length
  const vars = { from: fromName, to: toName, maxMb, maxMp, maxFiles: MAX_FILES }
  const accept = from === 'image/jpeg' ? 'image/jpeg,.jpg,.jpeg' : from

  return (
    <form onSubmit={onSubmit} noValidate>
      <div
        className={over ? 'drop-zone over' : 'drop-zone'}
        onDragOver={(e) => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setOver(false)
          void addFiles(e.dataTransfer.files)
        }}
      >
        <label htmlFor={`${id}-files`} className="button-outline">
          {s(locale, 'choose', vars)}
        </label>
        <input
          id={`${id}-files`}
          type="file"
          multiple
          accept={accept}
          className="visually-hidden"
          aria-describedby={`${id}-hint`}
          disabled={working}
          onChange={(e) => {
            void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <span>{s(locale, 'dropHint')}</span>
        <p id={`${id}-hint`} className="hint">
          {s(locale, 'limitHint', vars)}
        </p>
      </div>

      {lossy && (
        <div className="field">
          <label htmlFor={`${id}-quality`}>
            {s(locale, 'quality', { q: quality })}
          </label>
          <input
            id={`${id}-quality`}
            type="range"
            min={10}
            max={100}
            step={5}
            value={quality}
            aria-describedby={`${id}-quality-hint`}
            onChange={(e) => setQuality(Number(e.target.value))}
          />
          <p id={`${id}-quality-hint`} className="hint">
            {s(locale, 'qualityHint')}
          </p>
        </div>
      )}

      <div className="tool-bar">
        <button
          type="submit"
          className="button"
          disabled={!valid.length || working}
        >
          {working
            ? s(locale, 'converting', {
                done: items.filter(
                  (i) => i.status === 'done' || i.status === 'failed',
                ).length,
                count: valid.length,
              })
            : s(locale, 'convert', { count: valid.length, to: toName })}
        </button>
        <button
          type="button"
          className="button secondary"
          disabled={!items.length || working}
          onClick={clear}
        >
          {s(locale, 'clear')}
        </button>
      </div>

      <div aria-live="polite">
        {dropped > 0 && (
          <p className="error" role="alert">
            {s(locale, 'dropped', { count: dropped, max: MAX_FILES })}
          </p>
        )}
        {!items.length ? (
          <p className="status">{s(locale, 'empty', vars)}</p>
        ) : (
          !working &&
          done > 0 && (
            <p className="status">
              {s(locale, 'summary', { done, count: valid.length })}
            </p>
          )
        )}
      </div>

      {items.length > 0 && (
        <ul className="image-convert-list">
          {items.map((item) => (
            <li key={item.key} className="image-convert-item">
              {item.status === 'done' ? (
                <img
                  src={item.url}
                  alt={s(locale, 'previewAlt', { name: item.file.name })}
                  width={64}
                  height={64}
                  className="image-convert-thumb"
                />
              ) : (
                <span className="image-convert-thumb" aria-hidden="true" />
              )}
              <div className="image-convert-info">
                <strong dir="auto">{item.file.name}</strong>
                <ItemStatus item={item} locale={locale} vars={vars} />
              </div>
              <div className="image-convert-actions">
                {item.status === 'done' && (
                  <button
                    type="button"
                    className="button small"
                    aria-label={s(locale, 'downloadName', {
                      name: convertedName(item.file.name, to),
                    })}
                    onClick={() =>
                      downloadBlob(item.blob, convertedName(item.file.name, to))
                    }
                  >
                    {s(locale, 'download')}
                  </button>
                )}
                <button
                  type="button"
                  className="button-outline small"
                  aria-label={s(locale, 'remove', { name: item.file.name })}
                  disabled={working}
                  onClick={() => remove(item.key)}
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </form>
  )
}

function ItemStatus({
  item,
  locale,
  vars,
}: {
  item: Item
  locale: Locale
  vars: Record<string, string | number>
}) {
  const before = formatBytes(locale, item.file.size)
  switch (item.status) {
    case 'ready':
      return (
        <span className="hint">
          {before} · {s(locale, 'waiting')}
        </span>
      )
    case 'working':
      return (
        <span className="hint">
          {before} · {s(locale, 'working')}
        </span>
      )
    case 'invalid':
      return (
        <span className="error">
          {s(locale, checkErrors[item.check.error], {
            ...vars,
            detected: item.check.detected
              ? FORMAT_NAME[item.check.detected]
              : '',
          })}
        </span>
      )
    case 'failed':
      return (
        <span className="error">
          {s(locale, workerErrors[item.error], vars)}
        </span>
      )
    case 'done': {
      const change = sizeChange(item.file.size, item.blob.size)
      return (
        <span>
          <span className={change <= 0 ? 'ok' : undefined}>
            {s(locale, 'sizes', {
              before,
              after: formatBytes(locale, item.blob.size),
              change: `${change > 0 ? '+' : change < 0 ? '−' : '±'}${Math.abs(change)}%`,
            })}
          </span>{' '}
          <span className="hint">
            {s(locale, 'dimensions', {
              width: item.width,
              height: item.height,
            })}
          </span>
        </span>
      )
    }
  }
}
