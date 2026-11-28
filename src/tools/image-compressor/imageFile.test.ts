import { describe, expect, test } from 'vitest'
import {
  checkImageFile,
  MAX_BYTES,
  outputName,
  readImageSize,
  sniffImageType,
} from './imageFile.ts'

const bytes = (...values: number[]) => new Uint8Array(values)
const text = (s: string) => [...s].map((c) => c.charCodeAt(0))

function png(width: number, height: number): Uint8Array<ArrayBuffer> {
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

function jpeg(width: number, height: number): Uint8Array<ArrayBuffer> {
  // SOI, APP0 (length 16), SOF0
  const b = new Uint8Array(2 + 18 + 19)
  b.set([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10], 0)
  const sof = 20
  b.set([0xff, 0xc0, 0x00, 0x11, 0x08], sof)
  const v = new DataView(b.buffer)
  v.setUint16(sof + 5, height)
  v.setUint16(sof + 7, width)
  return b
}

function webpVp8x(width: number, height: number): Uint8Array<ArrayBuffer> {
  const b = new Uint8Array(30)
  b.set([...text('RIFF'), 0, 0, 0, 0, ...text('WEBP'), ...text('VP8X')])
  const w = width - 1
  const h = height - 1
  b.set([w & 0xff, (w >> 8) & 0xff, (w >> 16) & 0xff], 24)
  b.set([h & 0xff, (h >> 8) & 0xff, (h >> 16) & 0xff], 27)
  return b
}

describe('sniffImageType', () => {
  test('detects real formats by content', () => {
    expect(sniffImageType(png(1, 1))).toBe('image/png')
    expect(sniffImageType(jpeg(1, 1))).toBe('image/jpeg')
    expect(sniffImageType(webpVp8x(1, 1))).toBe('image/webp')
  })

  test.each([
    ['GIF', bytes(...text('GIF89a'))],
    ['SVG', bytes(...text('<svg xmlns='))],
    ['PHP disguised as .jpg', bytes(...text('<?php echo 1;'))],
    ['empty', bytes()],
  ])('rejects %s', (_, b) => {
    expect(sniffImageType(b)).toBeNull()
  })
})

describe('readImageSize', () => {
  test('reads PNG, JPEG and WebP dimensions from the header', () => {
    expect(readImageSize(png(640, 480), 'image/png')).toEqual({
      width: 640,
      height: 480,
    })
    expect(readImageSize(jpeg(1920, 1080), 'image/jpeg')).toEqual({
      width: 1920,
      height: 1080,
    })
    expect(readImageSize(webpVp8x(3000, 2000), 'image/webp')).toEqual({
      width: 3000,
      height: 2000,
    })
  })

  test('truncated JPEG returns null instead of throwing', () => {
    expect(
      readImageSize(bytes(0xff, 0xd8, 0xff, 0xe0, 0x00), 'image/jpeg'),
    ).toBeNull()
  })
})

describe('checkImageFile', () => {
  test('accepts a normal image', async () => {
    expect(await checkImageFile(new Blob([png(800, 600)]))).toEqual({
      ok: true,
      mime: 'image/png',
    })
  })

  test('refuses a decompression bomb (huge dimensions, tiny file)', async () => {
    expect(await checkImageFile(new Blob([png(30000, 30000)]))).toEqual({
      ok: false,
      error: 'tooManyPixels',
    })
  })

  test('refuses files over the size limit before reading them', async () => {
    const big = {
      size: MAX_BYTES + 1,
      arrayBuffer: () => Promise.reject(),
    } as Blob
    expect(await checkImageFile(big)).toEqual({ ok: false, error: 'tooLarge' })
  })

  test('refuses non-images whatever their name', async () => {
    const file = new File(['hello'], 'photo.jpg', { type: 'image/jpeg' })
    expect(await checkImageFile(file)).toEqual({
      ok: false,
      error: 'unsupported',
    })
  })
})

test('outputName replaces the extension safely', () => {
  expect(outputName('holiday.photo.PNG', 'image/webp')).toBe(
    'holiday.photo-compressed.webp',
  )
  expect(outputName('noext', 'image/jpeg')).toBe('noext-compressed.jpg')
  expect(outputName('.png', 'image/jpeg')).toBe('image-compressed.jpg')
})
