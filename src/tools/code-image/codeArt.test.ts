import { describe, expect, test } from 'vitest'
import { fakeCanvas } from '../og-image/testCanvas.ts'
import {
  CODE_SAMPLE,
  layoutCode,
  renderCodeImage,
  tokenise,
  tokeniseLine,
  type CodeOptions,
} from './codeArt.ts'

const kinds = (line: string, lang: Parameters<typeof tokeniseLine>[1]) =>
  tokeniseLine(line, lang).tokens.map((t) => `${t.kind}:${t.text}`)

describe('tokeniser', () => {
  test('JavaScript: keywords, strings, numbers, comments', () => {
    expect(kinds('const x = "a" + 42; // note', 'javascript')).toEqual([
      'keyword:const',
      'text: x ',
      'punctuation:=',
      'text: ',
      'string:"a"',
      'text: ',
      'punctuation:+',
      'text: ',
      'number:42',
      'punctuation:;',
      'text: ',
      'comment:// note',
    ])
  })

  test('identifiers containing keywords are not keywords', () => {
    expect(kinds('constant', 'javascript')).toEqual(['text:constant'])
  })

  test('CSS: # is a colour, not a comment; at-rules are keywords', () => {
    expect(kinds('@media a { color: #fff; } /* c */', 'css')).toContain(
      'number:#fff',
    )
    expect(kinds('@media a', 'css')[0]).toBe('keyword:@media')
    expect(kinds('a /* c */', 'css').at(-1)).toBe('comment:/* c */')
  })

  test('Python and shell comments start with #', () => {
    expect(kinds('x = 1  # one', 'python').at(-1)).toBe('comment:# one')
    expect(kinds('echo hi', 'bash')[0]).toBe('keyword:echo')
  })

  test('HTML tag names are highlighted', () => {
    expect(kinds('<div class="a">', 'html')).toContain('keyword:div')
  })

  test('block comments carry across lines', () => {
    const lines = tokenise('a /* start\nmiddle\nend */ b', 'javascript')
    expect(lines[1]).toEqual([{ text: 'middle', kind: 'comment' }])
    expect(lines[2]![0]).toEqual({ text: 'end */', kind: 'comment' })
    expect(lines[2]!.at(-1)).toEqual({ text: ' b', kind: 'text' })
  })

  test('plain text is not coloured and Arabic identifiers are words', () => {
    expect(kinds('if "x"', 'plain')).toEqual(['text:if "x"'])
    expect(kinds('const اسم = 1', 'javascript')[1]).toBe('text: اسم ')
  })
})

describe('layout', () => {
  const measure = (t: string) => t.length * 10
  const base = { padding: 48, fontSize: 16, lineNumbers: true, chrome: true }

  test('width follows the longest line, with a minimum', () => {
    const short = layoutCode(['a'], base, measure)!
    expect(short.innerWidth).toBe(320)
    const long = layoutCode(['x'.repeat(100)], base, measure)!
    expect(long.innerWidth).toBe(1000 + 34 + 48)
    expect(long.scale).toBe(2)
  })

  test('chrome off removes the title bar height', () => {
    const on = layoutCode(['a', 'b'], base, measure)!
    const off = layoutCode(['a', 'b'], { ...base, chrome: false }, measure)!
    expect(on.height - off.height).toBe(44)
  })

  test('large images drop below 2× and huge ones are refused', () => {
    const big = layoutCode(Array(400).fill('x'.repeat(300)), base, measure)!
    expect(big.scale).toBeLessThan(2)
    expect(big.width * big.scale * big.height * big.scale).toBeLessThanOrEqual(
      16_000_000,
    )
    expect(
      layoutCode(Array(500).fill('x'.repeat(5000)), base, measure),
    ).toBeNull()
  })
})

describe('renderCodeImage', () => {
  test('draws left to right at 2× with every token', () => {
    const { canvas, calls } = fakeCanvas()
    const options: CodeOptions = {
      code: CODE_SAMPLE,
      language: 'javascript',
      theme: 'midnight',
      padding: 48,
      fontSize: 16,
      lineNumbers: true,
      chrome: true,
      title: 'orders.js',
    }
    const layout = renderCodeImage(canvas, options)!
    expect(canvas.width).toBe(Math.round(layout.width * 2))
    const texts = calls.filter((c) => c.method === 'fillText')
    expect(texts.every((c) => c.state.direction === 'ltr')).toBe(true)
    expect(texts.some((c) => c.args[0] === 'orders.js')).toBe(true)
    expect(texts.some((c) => c.args[0] === '13')).toBe(true) // last line number
  })
})
