import { describe, expect, test } from 'vitest'
import { encodeIco } from './ico.ts'
import { looksLikeSvg, prepareSvg } from './load.ts'
import {
  buildManifest,
  buildReadme,
  buildSnippet,
  fillFor,
  OUTPUTS,
} from './pack.ts'
import { crc32, createZip } from './zip.ts'

const ascii = (s: string) => new TextEncoder().encode(s)

describe('crc32', () => {
  test('matches the standard check value', () => {
    expect(crc32(ascii('123456789'))).toBe(0xcbf43926)
    expect(crc32(new Uint8Array())).toBe(0)
  })
})

describe('createZip', () => {
  test('writes stored entries, a central directory and an end record', () => {
    const files = [
      { name: 'a.txt', data: ascii('hello') },
      { name: 'مجلد/ب.txt', data: ascii('world!') },
    ]
    const zip = createZip(files, new Date(2024, 4, 17, 10, 30, 20))
    const view = new DataView(zip.buffer)
    expect(view.getUint32(0, true)).toBe(0x04034b50)
    expect(view.getUint16(6, true)).toBe(0x0800) // UTF-8 names
    expect(view.getUint16(8, true)).toBe(0) // stored
    expect(view.getUint32(14, true)).toBe(crc32(ascii('hello')))
    expect(view.getUint32(18, true)).toBe(5)
    expect(new TextDecoder().decode(zip.subarray(30, 35))).toBe('a.txt')
    expect(new TextDecoder().decode(zip.subarray(35, 40))).toBe('hello')
    // DOS date: 2024-05-17
    expect(view.getUint16(12, true)).toBe(((2024 - 1980) << 9) | (5 << 5) | 17)

    const end = zip.length - 22
    expect(view.getUint32(end, true)).toBe(0x06054b50)
    expect(view.getUint16(end + 10, true)).toBe(2)
    const centralOffset = view.getUint32(end + 16, true)
    const centralSize = view.getUint32(end + 12, true)
    expect(centralOffset + centralSize).toBe(end)
    expect(view.getUint32(centralOffset, true)).toBe(0x02014b50)
    // Second central entry points at the second local header.
    const firstNameLength = view.getUint16(centralOffset + 28, true)
    const second = centralOffset + 46 + firstNameLength
    const secondLocal = view.getUint32(second + 42, true)
    expect(view.getUint32(secondLocal, true)).toBe(0x04034b50)
    const nameLength = view.getUint16(secondLocal + 26, true)
    expect(
      new TextDecoder().decode(
        zip.subarray(secondLocal + 30, secondLocal + 30 + nameLength),
      ),
    ).toBe('مجلد/ب.txt')
  })
})

describe('encodeIco', () => {
  test('header, directory entries and embedded PNG data', () => {
    const a = new Uint8Array([1, 2, 3])
    const b = new Uint8Array([4, 5, 6, 7])
    const ico = encodeIco([
      { size: 16, png: a },
      { size: 256, png: b },
    ])
    const view = new DataView(ico.buffer)
    expect(view.getUint16(0, true)).toBe(0)
    expect(view.getUint16(2, true)).toBe(1)
    expect(view.getUint16(4, true)).toBe(2)
    expect(view.getUint8(6)).toBe(16)
    expect(view.getUint8(6 + 16)).toBe(0) // 256 is stored as 0
    expect(view.getUint16(6 + 6, true)).toBe(32)
    expect(view.getUint32(6 + 8, true)).toBe(3)
    const firstOffset = view.getUint32(6 + 12, true)
    expect(firstOffset).toBe(6 + 32)
    expect([...ico.subarray(firstOffset, firstOffset + 3)]).toEqual([1, 2, 3])
    expect(view.getUint32(22 + 12, true)).toBe(firstOffset + 3)
    expect(ico.length).toBe(6 + 32 + 7)
  })
})

describe('pack text files', () => {
  test('manifest lists the Android icons and falls back on bad colours', () => {
    const manifest = JSON.parse(
      buildManifest({
        name: 'موقعي',
        shortName: '',
        themeColor: 'red',
        background: 'transparent',
      }),
    )
    expect(manifest.name).toBe('موقعي')
    expect(manifest.short_name).toBe('موقعي')
    expect(manifest.theme_color).toBe('#ffffff')
    expect(manifest.background_color).toBe('#ffffff')
    expect(
      manifest.icons.find((i: { purpose?: string }) => i.purpose === 'maskable')
        .src,
    ).toBe('/icon-maskable-512.png')
  })

  test('snippet links every file the zip contains', () => {
    const snippet = buildSnippet('#123abc')
    for (const href of [
      '/favicon.ico',
      '/favicon-32x32.png',
      '/favicon-16x16.png',
      '/apple-touch-icon.png',
      '/site.webmanifest',
    ])
      expect(snippet).toContain(`href="${href}"`)
    expect(snippet).toContain('content="#123abc"')
    expect(buildSnippet('"><script>')).not.toContain('<script>')
    for (const output of OUTPUTS) expect(buildReadme()).toContain(output.name)
  })

  test('opaque outputs are filled even on a transparent background', () => {
    expect(fillFor({ opaque: true }, 'transparent')).toBe('#ffffff')
    expect(fillFor({}, 'transparent')).toBeNull()
    expect(fillFor({}, '#000000')).toBe('#000000')
  })
})

describe('SVG input', () => {
  test('recognises SVG markup after a prolog', () => {
    expect(looksLikeSvg('<?xml version="1.0"?>\n<!-- x --><svg>')).toBe(true)
    expect(looksLikeSvg('<html><svg>')).toBe(false)
  })

  test('gives a viewBox-only SVG pixel dimensions; rejects unusable ones', () => {
    const out = prepareSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 20"/>',
    )
    expect(out).toContain('width="512"')
    expect(out).toContain('height="1024"')
    expect(prepareSvg('<svg xmlns="http://www.w3.org/2000/svg"/>')).toBe(
      'svgNoSize',
    )
    expect(prepareSvg('<svg><g></svg>')).toBeNull()
    expect(
      prepareSvg(
        '<!DOCTYPE s [<!ENTITY x "y">]><svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>',
      ),
    ).toBeNull()
  })
})
