/** Canvas drawing for the icon pack. Browser-only: call from effects and handlers. */
import { fillFor } from './pack.ts'

export const SANS =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans Arabic', 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif"

export type IconSource =
  | { kind: 'image'; image: HTMLImageElement }
  | { kind: 'text'; text: string; color: string }

export interface DrawOptions {
  size: number
  /** 'transparent' or a #rrggbb colour. */
  background: string
  /** Percent of the side left empty on each edge. */
  padding: number
  /** Corner rounding, percent of half the side. */
  radius: number
  opaque?: boolean
  maskable?: boolean
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  size: number,
  radius: number,
) {
  const r = Math.min(radius, size / 2)
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.arcTo(size, 0, size, size, r)
  ctx.arcTo(size, size, 0, size, r)
  ctx.arcTo(0, size, 0, 0, r)
  ctx.arcTo(0, 0, size, 0, r)
  ctx.closePath()
}

/** Minimum padding for a maskable icon: launchers may crop ~20% per edge. */
export const MASKABLE_PADDING = 20

export function drawIcon(
  canvas: HTMLCanvasElement,
  source: IconSource,
  options: DrawOptions,
): void {
  const { size, padding, radius, maskable = false } = options
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.clearRect(0, 0, size, size)

  const fill = fillFor(options, options.background)
  const corner = maskable ? 0 : (radius / 100) * (size / 2)
  if (corner > 0) {
    roundedRect(ctx, size, corner)
    if (fill) {
      ctx.fillStyle = fill
      ctx.fill()
    }
    ctx.clip()
  } else if (fill) {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, size, size)
  }

  const pad = maskable ? Math.max(padding, MASKABLE_PADDING) : padding
  const inset = (size * pad) / 100
  const box = size - inset * 2

  if (source.kind === 'image') {
    const { image } = source
    const w = Math.max(image.naturalWidth || image.width, 1)
    const h = Math.max(image.naturalHeight || image.height, 1)
    const scale = Math.min(box / w, box / h)
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(
      image,
      (size - w * scale) / 2,
      (size - h * scale) / 2,
      w * scale,
      h * scale,
    )
    return
  }

  const text = source.text.trim()
  if (!text) return
  ctx.direction = /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(text)
    ? 'rtl'
    : 'ltr'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = source.color
  // Measure at a reference size, then scale so the glyphs fill the box.
  const reference = 100
  ctx.font = `700 ${reference}px ${SANS}`
  const m = ctx.measureText(text)
  const width = Math.max(
    m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
    m.width,
    1,
  )
  const height = Math.max(
    m.actualBoundingBoxAscent + m.actualBoundingBoxDescent || reference * 0.75,
    1,
  )
  const fontSize = reference * Math.min(box / width, box / height)
  ctx.font = `700 ${fontSize}px ${SANS}`
  const fitted = ctx.measureText(text)
  const ascent = fitted.actualBoundingBoxAscent || fontSize * 0.72
  const descent = fitted.actualBoundingBoxDescent || 0
  const offsetX =
    (fitted.actualBoundingBoxLeft - fitted.actualBoundingBoxRight) / 2 || 0
  ctx.fillText(text, size / 2 + offsetX, size / 2 + (ascent - descent) / 2)
}

export function renderIcon(source: IconSource, options: DrawOptions) {
  const canvas = document.createElement('canvas')
  drawIcon(canvas, source, options)
  return canvas
}

export async function canvasPng(
  canvas: HTMLCanvasElement,
): Promise<Uint8Array> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/png'),
  )
  if (!blob) throw new Error('encode')
  return new Uint8Array(await blob.arrayBuffer())
}
