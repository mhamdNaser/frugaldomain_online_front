/// <reference lib="webworker" />
import type { OutputMime } from './imageFile.ts'

export interface CompressRequest {
  file: Blob
  type: OutputMime
  quality: number // 0..1
  maxWidth: number | null
}

export type CompressResponse =
  | { ok: true; blob: Blob; width: number; height: number }
  | { ok: false; error: 'noSupport' | 'failed' }

declare const self: DedicatedWorkerGlobalScope

self.onmessage = async ({ data }: MessageEvent<CompressRequest>) => {
  self.postMessage(await compress(data))
}

async function compress({
  file,
  type,
  quality,
  maxWidth,
}: CompressRequest): Promise<CompressResponse> {
  if (
    typeof OffscreenCanvas === 'undefined' ||
    typeof createImageBitmap === 'undefined'
  )
    return { ok: false, error: 'noSupport' }
  try {
    const source = await createImageBitmap(file)
    const scale =
      maxWidth && source.width > maxWidth ? maxWidth / source.width : 1
    const width = Math.max(1, Math.round(source.width * scale))
    const height = Math.max(1, Math.round(source.height * scale))

    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d')
    if (!ctx) return { ok: false, error: 'noSupport' }
    if (type === 'image/jpeg') {
      ctx.fillStyle = '#ffffff' // JPEG has no alpha; avoid black backgrounds
      ctx.fillRect(0, 0, width, height)
    }
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(source, 0, 0, width, height)
    source.close()

    const blob = await canvas.convertToBlob({ type, quality })
    return { ok: true, blob, width, height }
  } catch {
    return { ok: false, error: 'failed' }
  }
}
