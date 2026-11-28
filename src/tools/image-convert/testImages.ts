// Minimal valid headers for tests (content sniffing only; not decodable images).
const text = (s: string) => [...s].map((c) => c.charCodeAt(0))

export function png(width: number, height: number): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(33)
  b.set([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    0,
    0,
    0,
    13,
    ...text('IHDR'),
  ])
  const v = new DataView(b.buffer)
  v.setUint32(16, width)
  v.setUint32(20, height)
  return b
}

export function jpeg(width: number, height: number): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(2 + 18 + 19)
  b.set([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 0)
  b.set([0xff, 0xc0, 0x00, 0x11, 0x08], 20)
  const v = new DataView(b.buffer)
  v.setUint16(25, height)
  v.setUint16(27, width)
  return b
}
