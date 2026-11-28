import { describe, expect, test } from 'vitest'
import {
  buildOgTags,
  cleanHost,
  escapeAttr,
  renderOgImage,
  textDirection,
  wrap,
} from './canvasArt.ts'
import { fakeCanvas } from './testCanvas.ts'

const measure = (text: string) => Array.from(text).length * 10

describe('wrap', () => {
  test('wraps greedily by words and keeps explicit line breaks', () => {
    expect(wrap(measure, 'aaa bbb ccc', 70)).toEqual(['aaa bbb', 'ccc'])
    expect(wrap(measure, 'one\ntwo', 1000)).toEqual(['one', 'two'])
  })

  test('breaks a word longer than the line', () => {
    expect(wrap(measure, 'abcdefghij', 40)).toEqual(['abcd', 'efgh', 'ij'])
  })

  test('wraps Arabic words', () => {
    expect(wrap(measure, 'مرحبا بكم في الموقع', 100)).toEqual([
      'مرحبا بكم',
      'في الموقع',
    ])
  })
})

describe('textDirection', () => {
  test('uses the first strong character', () => {
    expect(textDirection('2024 إطلاق')).toBe('rtl')
    expect(textDirection('Hello مرحبا')).toBe('ltr')
    expect(textDirection('123')).toBe('ltr')
  })
})

describe('renderOgImage', () => {
  test('sizes the canvas and lays out Latin text from the left', () => {
    const { canvas, calls } = fakeCanvas()
    const result = renderOgImage(canvas, {
      title: 'Hello world',
      site: 'example.com',
      size: 'square',
    })
    expect(canvas.width).toBe(1080)
    expect(canvas.height).toBe(1080)
    expect(result).toMatchObject({ direction: 'ltr', titleLines: 1 })
    const title = calls.find(
      (c) => c.method === 'fillText' && c.args[0] === 'Hello world',
    )!
    expect(title.state).toMatchObject({ direction: 'ltr', textAlign: 'left' })
    expect(title.args[1]).toBe(Math.round(1080 * 0.075))
  })

  test('Arabic titles are drawn right to left from the right edge; the site stays LTR', () => {
    const { canvas, calls } = fakeCanvas()
    const result = renderOgImage(canvas, {
      title: 'أنجز أسرع بأدوات تعمل داخل متصفحك',
      subtitle: 'أدوات مجانية',
      site: '@frugal',
    })
    expect(result?.direction).toBe('rtl')
    const title = calls.find(
      (c) => c.method === 'fillText' && String(c.args[0]).startsWith('أنجز'),
    )!
    expect(title.state).toMatchObject({ direction: 'rtl', textAlign: 'right' })
    expect(title.args[1]).toBe(1200 - Math.round(1200 * 0.075))
    const site = calls.find(
      (c) => c.method === 'fillText' && c.args[0] === '@frugal',
    )!
    expect(site.state.direction).toBe('ltr')
  })

  test('a very long title shrinks instead of overflowing', () => {
    const { canvas } = fakeCanvas()
    const result = renderOgImage(canvas, {
      title: 'word '.repeat(40),
    })
    expect(result!.titleLines).toBeLessThanOrEqual(4)
  })
})

describe('meta tags', () => {
  test('escape user text and fall back to example.com for a bad host', () => {
    expect(escapeAttr('a "b" <c> & d')).toBe(
      'a &quot;b&quot; &lt;c&gt; &amp; d',
    )
    expect(cleanHost('https://My.Site.com/path')).toBe('my.site.com')
    expect(cleanHost('"><script>')).toBe('example.com')
    const tags = buildOgTags({
      title: 'T "x"',
      subtitle: 'S',
      site: 'a.io',
      width: 1200,
      height: 630,
    })
    expect(tags).toContain('content="T &quot;x&quot;"')
    expect(tags).toContain('content="https://a.io/og-image.png"')
    expect(tags).toContain('og:image:height" content="630"')
  })
})
