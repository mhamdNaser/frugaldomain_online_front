/**
 * A PNG-embedded ICO: a 6-byte header, a 16-byte directory entry per image,
 * then the PNG files themselves. Read by every browser since Windows Vista.
 */
export interface IcoImage {
  /** Square size in pixels (1–256). */
  size: number
  png: Uint8Array
}

export function encodeIco(images: IcoImage[]): Uint8Array {
  const headerSize = 6 + images.length * 16
  const total = images.reduce(
    (sum, image) => sum + image.png.length,
    headerSize,
  )
  const out = new Uint8Array(total)
  const view = new DataView(out.buffer)
  view.setUint16(0, 0, true) // reserved
  view.setUint16(2, 1, true) // 1 = icon
  view.setUint16(4, images.length, true)

  let offset = headerSize
  images.forEach((image, index) => {
    const entry = 6 + index * 16
    const side = image.size >= 256 ? 0 : image.size // 256 is written as 0
    view.setUint8(entry, side)
    view.setUint8(entry + 1, side)
    view.setUint8(entry + 2, 0) // no palette
    view.setUint8(entry + 3, 0)
    view.setUint16(entry + 4, 1, true) // colour planes
    view.setUint16(entry + 6, 32, true) // bits per pixel
    view.setUint32(entry + 8, image.png.length, true)
    view.setUint32(entry + 12, offset, true)
    out.set(image.png, offset)
    offset += image.png.length
  })
  return out
}
