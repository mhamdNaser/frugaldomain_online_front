import { checkImageFile } from '../image-compressor/imageFile.ts'

export const MAX_SVG_BYTES = 5 * 1024 * 1024

export type LoadError =
  | 'unsupported'
  | 'tooLarge'
  | 'tooManyPixels'
  | 'svgInvalid'
  | 'svgNoSize'
  | 'decode'

export type Loaded =
  | { ok: true; image: HTMLImageElement; url: string }
  | { ok: false; error: LoadError }

/**
 * Looks like SVG markup: an <svg> tag near the start, after any prolog.
 * (`\s` also matches a byte-order mark.)
 */
export const looksLikeSvg = (head: string) =>
  /^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*|<!DOCTYPE[^>[]*>\s*)*<svg[\s>]/i.test(
    head,
  )

/**
 * Gives an SVG explicit pixel dimensions so an <img> decodes it at a known
 * size (an SVG with only a viewBox has no natural size in some browsers).
 * Returns null when the markup is not usable. The document is detached and
 * never attached to the page.
 */
export function prepareSvg(text: string): string | 'svgNoSize' | null {
  if (/<!ENTITY/i.test(text)) return null
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  if (doc.getElementsByTagName('parsererror').length) return null
  const root = doc.documentElement
  if (!root || root.localName !== 'svg') return null
  const box = (root.getAttribute('viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  const width = root.getAttribute('width') ?? ''
  const height = root.getAttribute('height') ?? ''
  const fixed =
    parseFloat(width) > 0 && parseFloat(height) > 0 && !/%/.test(width + height)
  if (!fixed) {
    if (box.length !== 4 || !(box[2]! > 0) || !(box[3]! > 0)) return 'svgNoSize'
    const scale = 1024 / Math.max(box[2]!, box[3]!)
    root.setAttribute('width', String(Math.round(box[2]! * scale)))
    root.setAttribute('height', String(Math.round(box[3]! * scale)))
  }
  return new XMLSerializer().serializeToString(root)
}

function decode(blob: Blob): Promise<Loaded> {
  const url = URL.createObjectURL(blob)
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => {
      if (image.naturalWidth && image.naturalHeight)
        resolve({ ok: true, image, url })
      else {
        URL.revokeObjectURL(url)
        resolve({ ok: false, error: 'svgNoSize' })
      }
    }
    image.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ ok: false, error: 'decode' })
    }
    image.src = url
  })
}

/**
 * Raster files are checked by their magic bytes and header dimensions;
 * SVG is parsed in a detached document and shown only through <img>, where
 * scripts never run. Browser-only.
 */
export async function loadIconFile(file: File): Promise<Loaded> {
  const check = await checkImageFile(file)
  if (check.ok) return decode(file)
  if (check.error !== 'unsupported') return { ok: false, error: check.error }
  if (file.size > MAX_SVG_BYTES) return { ok: false, error: 'tooLarge' }
  const text = await file.text()
  if (!looksLikeSvg(text.slice(0, 4096)))
    return { ok: false, error: 'unsupported' }
  const prepared = prepareSvg(text)
  if (prepared === null) return { ok: false, error: 'svgInvalid' }
  if (prepared === 'svgNoSize') return { ok: false, error: 'svgNoSize' }
  return decode(new Blob([prepared], { type: 'image/svg+xml' }))
}
