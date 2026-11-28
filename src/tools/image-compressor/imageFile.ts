export type ImageMime = 'image/jpeg' | 'image/png' | 'image/webp'
export type OutputMime = 'image/jpeg' | 'image/webp'

export const MAX_BYTES = 25 * 1024 * 1024
export const MAX_PIXELS = 40_000_000

/** Identify the real format from magic bytes; the file name and browser MIME are not trusted. */
export function sniffImageType(b: Uint8Array): ImageMime | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47 &&
    b[4] === 0x0d &&
    b[5] === 0x0a &&
    b[6] === 0x1a &&
    b[7] === 0x0a
  )
    return 'image/png'
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP')
    return 'image/webp'
  return null
}

/**
 * Read width/height from the header without decoding, so oversized images
 * are refused before the browser allocates memory for them.
 */
export function readImageSize(
  b: Uint8Array,
  mime: ImageMime,
): { width: number; height: number } | null {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength)
  try {
    if (mime === 'image/png') {
      return { width: v.getUint32(16), height: v.getUint32(20) }
    }
    if (mime === 'image/webp') {
      const chunk = ascii(b, 12, 4)
      if (chunk === 'VP8X')
        return { width: uint24le(b, 24) + 1, height: uint24le(b, 27) + 1 }
      if (chunk === 'VP8L') {
        const bits = v.getUint32(21, true)
        return {
          width: (bits & 0x3fff) + 1,
          height: ((bits >> 14) & 0x3fff) + 1,
        }
      }
      if (chunk === 'VP8 ')
        return {
          width: v.getUint16(26, true) & 0x3fff,
          height: v.getUint16(28, true) & 0x3fff,
        }
      return null
    }
    // JPEG: walk segments until a start-of-frame marker.
    let i = 2
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) return null
      const marker = b[i + 1]!
      if (marker === 0xff) {
        i++
        continue
      }
      const isSof =
        marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)
      if (isSof)
        return { width: v.getUint16(i + 7), height: v.getUint16(i + 5) }
      i += 2 + v.getUint16(i + 2)
    }
    return null
  } catch {
    return null // truncated header
  }
}

export type ImageCheck =
  | { ok: true; mime: ImageMime }
  | { ok: false; error: 'unsupported' | 'tooLarge' | 'tooManyPixels' }

export async function checkImageFile(file: Blob): Promise<ImageCheck> {
  if (file.size > MAX_BYTES) return { ok: false, error: 'tooLarge' }
  const bytes = new Uint8Array(await file.arrayBuffer())
  const mime = sniffImageType(bytes)
  if (!mime) return { ok: false, error: 'unsupported' }
  const size = readImageSize(bytes, mime)
  if (!size || size.width === 0 || size.height === 0)
    return { ok: false, error: 'unsupported' }
  if (size.width * size.height > MAX_PIXELS)
    return { ok: false, error: 'tooManyPixels' }
  return { ok: true, mime }
}

export function outputName(original: string, mime: OutputMime): string {
  const base = original.replace(/\.[^./\\]*$/, '') || 'image'
  return `${base}-compressed.${mime === 'image/webp' ? 'webp' : 'jpg'}`
}

function ascii(b: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...b.subarray(start, start + length))
}

function uint24le(b: Uint8Array, i: number): number {
  return (b[i] ?? 0) | ((b[i + 1] ?? 0) << 8) | ((b[i + 2] ?? 0) << 16)
}
