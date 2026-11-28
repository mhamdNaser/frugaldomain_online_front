import { sizedSvg } from './svgTools.ts'

export const MIN_PNG = 16
export const MAX_PNG = 4096

/**
 * Draws an already-sanitised SVG into a PNG. The markup is decoded by an
 * <img> from a blob: URL, where scripts never run and external resources are
 * never fetched, and it is never inserted into the page. Browser-only.
 */
export async function svgToPng(svg: string, width: number): Promise<Blob> {
  const sized = sizedSvg(svg, width)
  if (!sized || sized.height > MAX_PNG * 2) throw new Error('size')
  const url = URL.createObjectURL(
    new Blob([sized.svg], { type: 'image/svg+xml' }),
  )
  try {
    const image = new Image()
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new Error('decode'))
      image.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = sized.width
    canvas.height = sized.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('canvas')
    context.drawImage(image, 0, 0, sized.width, sized.height)
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/png'),
    )
    if (!blob) throw new Error('encode')
    return blob
  } finally {
    URL.revokeObjectURL(url)
  }
}
