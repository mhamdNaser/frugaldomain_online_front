/// <reference lib="webworker" />
import type { ImageMime } from './convert.ts'

export interface ConvertRequest {
  id: number
  file: Blob
  to: ImageMime
  /** 0..1, used by lossy formats (WebP, JPEG). */
  quality: number
}

export type ConvertResponse =
  | { id: number; ok: true; blob: Blob; width: number; height: number }
  | { id: number; ok: false; error: 'noSupport' | 'failed' }

declare const self: DedicatedWorkerGlobalScope

self.onmessage = async ({ data }: MessageEvent<ConvertRequest>) => {
  self.postMessage(await convert(data))
}

async function convert({
  id,
  file,
  to,
  quality,
}: ConvertRequest): Promise<ConvertResponse> {
  if (
    typeof OffscreenCanvas === 'undefined' ||
    typeof createImageBitmap === 'undefined'
  )
    return { id, ok: false, error: 'noSupport' }
  try {
    const source = await createImageBitmap(file)
    const { width, height } = source
    const canvas = new OffscreenCanvas(width, height)
    const ctx = canvas.getContext('2d')
    if (!ctx) return { id, ok: false, error: 'noSupport' }
    if (to === 'image/jpeg') {
      ctx.fillStyle = '#ffffff' // JPEG has no alpha
      ctx.fillRect(0, 0, width, height)
    }
    ctx.drawImage(source, 0, 0)
    source.close()
    const blob = await canvas.convertToBlob({ type: to, quality })
    // Browsers that cannot encode a format silently return PNG instead.
    if (blob.type !== to) return { id, ok: false, error: 'noSupport' }
    return { id, ok: true, blob, width, height }
  } catch {
    return { id, ok: false, error: 'failed' }
  }
}
