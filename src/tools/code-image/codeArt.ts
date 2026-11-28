/**
 * Code screenshots on a canvas: a small tokeniser for syntax colour, a pure
 * layout step and the renderer. Canvas calls happen only from effects and
 * handlers.
 */
import { MONO, roundedRect, SANS } from '../og-image/canvasArt.ts'

export const MAX_CODE_CHARS = 20_000
export const MAX_CODE_LINES = 500
/** iOS Safari refuses canvases above ~16.7 million pixels. */
export const MAX_CANVAS_PIXELS = 16_000_000
export const MAX_CANVAS_SIDE = 16_384

export type ThemeId = 'midnight' | 'paper' | 'sky'
export type TokenKind =
  'text' | 'comment' | 'string' | 'keyword' | 'number' | 'punctuation'

export interface CodeTheme {
  id: ThemeId
  background: string
  gradient?: [string, string]
  window: string
  frame: string
  gutter: string
  colors: Record<TokenKind, string>
}

export const CODE_THEMES: readonly CodeTheme[] = [
  {
    id: 'midnight',
    background: '#0b1220',
    window: '#111c31',
    frame: '#1e2a41',
    gutter: '#3f4d63',
    colors: {
      text: '#e2e8f0',
      comment: '#7b8aa1',
      string: '#7dd3a8',
      keyword: '#7cc4ff',
      number: '#f0b17a',
      punctuation: '#94a3b8',
    },
  },
  {
    id: 'paper',
    background: '#f1f5f9',
    window: '#ffffff',
    frame: '#e2e8f0',
    gutter: '#94a3b8',
    colors: {
      text: '#0f172a',
      comment: '#64748b',
      string: '#0f766e',
      keyword: '#1d4ed8',
      number: '#b45309',
      punctuation: '#475569',
    },
  },
  {
    id: 'sky',
    background: '#0ea5e9',
    gradient: ['#0ea5e9', '#1e3a8a'],
    window: '#0f1b2e',
    frame: '#1b2b45',
    gutter: '#566a85',
    colors: {
      text: '#e6edf7',
      comment: '#8195b3',
      string: '#8ee0c0',
      keyword: '#69b9ff',
      number: '#ffc48c',
      punctuation: '#9fb0c7',
    },
  },
]

export type LanguageId =
  'javascript' | 'json' | 'html' | 'css' | 'php' | 'python' | 'bash' | 'plain'

export const CODE_LANGUAGES: readonly { id: LanguageId; label: string }[] = [
  { id: 'javascript', label: 'JavaScript / TypeScript' },
  { id: 'json', label: 'JSON' },
  { id: 'html', label: 'HTML' },
  { id: 'css', label: 'CSS' },
  { id: 'php', label: 'PHP' },
  { id: 'python', label: 'Python' },
  { id: 'bash', label: 'Shell' },
  { id: 'plain', label: 'Plain text' },
]

const words = (list: string) => new Set(list.split(' '))

const KEYWORDS: Record<LanguageId, Set<string>> = {
  javascript: words(
    'const let var function return if else for while do switch case break continue await async import from export default class extends new try catch finally throw typeof instanceof in of null undefined true false this super yield interface type enum implements public private protected readonly as void',
  ),
  python: words(
    'def return if elif else for while import from as class try except finally raise with lambda None True False and or not in is pass break continue yield global nonlocal async await self',
  ),
  php: words(
    'function return if else elseif foreach for while class public private protected static new use namespace echo null true false array fn match throw try catch extends implements interface',
  ),
  css: words('important'),
  html: words(''),
  bash: words(
    'if then else elif fi for do done while case esac function export echo cd local return sudo',
  ),
  json: words('true false null'),
  plain: words(''),
}

/** Line and block comment markers per language. */
const COMMENTS: Record<
  LanguageId,
  { line: string[]; block: [string, string][] }
> = {
  javascript: { line: ['//'], block: [['/*', '*/']] },
  json: { line: [], block: [] },
  html: { line: [], block: [['<!--', '-->']] },
  css: { line: [], block: [['/*', '*/']] },
  php: { line: ['//', '#'], block: [['/*', '*/']] },
  python: { line: ['#'], block: [] },
  bash: { line: ['#'], block: [] },
  plain: { line: [], block: [] },
}

export interface Token {
  text: string
  kind: TokenKind
}

/**
 * A deliberately small tokeniser: strings, comments, numbers and keywords
 * carry most of what syntax colour tells a reader. `open` is the closing
 * marker of a block comment still open from the previous line.
 */
export function tokeniseLine(
  line: string,
  language: LanguageId,
  open: string | null = null,
): { tokens: Token[]; open: string | null } {
  const tokens: Token[] = []
  const push = (text: string, kind: TokenKind) => {
    const last = tokens[tokens.length - 1]
    if (last && last.kind === kind && kind !== 'keyword') last.text += text
    else tokens.push({ text, kind })
  }
  const { line: lineComments, block } = COMMENTS[language]
  const keywords = KEYWORDS[language]
  let rest = line

  if (open) {
    const end = rest.indexOf(open)
    if (end === -1) {
      if (rest) push(rest, 'comment')
      return { tokens, open }
    }
    push(rest.slice(0, end + open.length), 'comment')
    rest = rest.slice(end + open.length)
  }

  if (language === 'plain') {
    if (rest) push(rest, 'text')
    return { tokens, open: null }
  }

  let guard = 0
  while (rest && guard++ < 5000) {
    if (lineComments.some((marker) => rest.startsWith(marker))) {
      push(rest, 'comment')
      break
    }
    const opener = block.find(([start]) => rest.startsWith(start))
    if (opener) {
      const end = rest.indexOf(opener[1], opener[0].length)
      if (end === -1) {
        push(rest, 'comment')
        return { tokens, open: opener[1] }
      }
      push(rest.slice(0, end + opener[1].length), 'comment')
      rest = rest.slice(end + opener[1].length)
      continue
    }
    const string =
      /^(?:"(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)/.exec(rest)
    if (string) {
      push(string[0], 'string')
      rest = rest.slice(string[0].length)
      continue
    }
    if (language === 'css') {
      const css = /^(?:@[\w-]+|!important|#[0-9a-fA-F]{3,8}\b)/.exec(rest)
      if (css) {
        push(css[0], css[0].startsWith('#') ? 'number' : 'keyword')
        rest = rest.slice(css[0].length)
        continue
      }
    }
    const number = /^(?:0x[\da-fA-F]+|\d+(?:\.\d+)?(?:e[-+]?\d+)?)/.exec(rest)
    if (number) {
      push(number[0], 'number')
      rest = rest.slice(number[0].length)
      continue
    }
    const word = (
      language === 'css' || language === 'html' || language === 'bash'
        ? /^[\p{L}_$][\p{L}\p{N}_$-]*/u
        : /^[\p{L}_$][\p{L}\p{N}_$]*/u
    ).exec(rest)
    if (word) {
      const previous = tokens[tokens.length - 1]?.text ?? ''
      const isTag = language === 'html' && /<\/?$/.test(previous)
      push(word[0], isTag || keywords.has(word[0]) ? 'keyword' : 'text')
      rest = rest.slice(word[0].length)
      continue
    }
    const space = /^\s+/.exec(rest)
    if (space) {
      push(space[0], 'text')
      rest = rest.slice(space[0].length)
      continue
    }
    const char = Array.from(rest)[0]!
    push(char, 'punctuation')
    rest = rest.slice(char.length)
  }
  return { tokens, open: null }
}

export function tokenise(code: string, language: LanguageId): Token[][] {
  let open: string | null = null
  return splitLines(code).map((line) => {
    const result = tokeniseLine(line, language, open)
    open = result.open
    return result.tokens
  })
}

export const splitLines = (code: string) =>
  code.replace(/\r\n?/g, '\n').replace(/\t/g, '  ').split('\n')

export interface CodeOptions {
  code: string
  language: LanguageId
  theme: ThemeId
  padding: number
  fontSize: number
  lineNumbers: boolean
  chrome: boolean
  title: string
}

export interface Layout {
  width: number
  height: number
  scale: number
  lineHeight: number
  gutterWidth: number
  innerWidth: number
  innerHeight: number
  chromeHeight: number
}

/** Image size in CSS pixels and the export scale (2× unless that is too big). */
export function layoutCode(
  lines: string[],
  options: Pick<CodeOptions, 'padding' | 'fontSize' | 'lineNumbers' | 'chrome'>,
  measure: (text: string) => number,
): Layout | null {
  const { padding, fontSize, lineNumbers, chrome } = options
  const lineHeight = Math.round(fontSize * 1.65)
  const gutterWidth = lineNumbers ? measure(String(lines.length)) + 24 : 0
  const longest = lines.reduce(
    (widest, line) => Math.max(widest, measure(line)),
    0,
  )
  const chromeHeight = chrome ? 44 : 0
  const innerWidth = Math.max(320, Math.ceil(longest + gutterWidth + 48))
  const innerHeight = chromeHeight + lines.length * lineHeight + 32
  const width = innerWidth + padding * 2
  const height = innerHeight + padding * 2
  const scale = Math.min(
    2,
    Math.sqrt(MAX_CANVAS_PIXELS / (width * height)),
    MAX_CANVAS_SIDE / width,
    MAX_CANVAS_SIDE / height,
  )
  if (scale < 0.5) return null
  return {
    width,
    height,
    scale: Math.floor(scale * 100) / 100,
    lineHeight,
    gutterWidth,
    innerWidth,
    innerHeight,
    chromeHeight,
  }
}

const DOTS = ['#ef4444', '#f59e0b', '#22c55e']

/** Draws the code image; returns its layout, or null when it would be too large. */
export function renderCodeImage(
  canvas: HTMLCanvasElement,
  options: CodeOptions,
): Layout | null {
  const theme =
    CODE_THEMES.find((t) => t.id === options.theme) ?? CODE_THEMES[0]!
  const { padding, fontSize, lineNumbers, chrome, title } = options
  const lines = splitLines(options.code)
  const probe = canvas.getContext('2d')
  if (!probe) return null
  probe.font = `${fontSize}px ${MONO}`
  const layout = layoutCode(lines, options, (t) => probe.measureText(t).width)
  if (!layout) return null
  const {
    width,
    height,
    scale,
    lineHeight,
    gutterWidth,
    innerWidth,
    innerHeight,
    chromeHeight,
  } = layout

  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  // Resizing resets the context, so state is set afterwards.
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  // Code reads left to right, even on the Arabic page.
  ctx.direction = 'ltr'

  if (theme.gradient) {
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, theme.gradient[0])
    gradient.addColorStop(1, theme.gradient[1])
    ctx.fillStyle = gradient
  } else ctx.fillStyle = theme.background
  ctx.fillRect(0, 0, width, height)

  ctx.save()
  if (padding > 0) {
    ctx.shadowColor = 'rgba(2, 6, 23, 0.35)'
    ctx.shadowBlur = 40
    ctx.shadowOffsetY = 18
  }
  ctx.fillStyle = theme.window
  roundedRect(
    ctx,
    padding,
    padding,
    innerWidth,
    innerHeight,
    padding > 0 ? 14 : 0,
  )
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = theme.frame
  ctx.lineWidth = 1
  roundedRect(
    ctx,
    padding + 0.5,
    padding + 0.5,
    innerWidth - 1,
    innerHeight - 1,
    padding > 0 ? 14 : 0,
  )
  ctx.stroke()

  if (chrome) {
    DOTS.forEach((colour, index) => {
      ctx.fillStyle = colour
      ctx.beginPath()
      ctx.arc(padding + 24 + index * 20, padding + 22, 6, 0, Math.PI * 2)
      ctx.fill()
    })
    if (title) {
      ctx.fillStyle = theme.colors.comment
      ctx.font = `500 ${Math.round(fontSize * 0.8)}px ${SANS}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(
        title,
        padding + innerWidth / 2,
        padding + 22,
        innerWidth - 160,
      )
    }
    ctx.beginPath()
    ctx.moveTo(padding, padding + chromeHeight)
    ctx.lineTo(padding + innerWidth, padding + chromeHeight)
    ctx.strokeStyle = theme.frame
    ctx.stroke()
  }

  ctx.font = `${fontSize}px ${MONO}`
  ctx.textBaseline = 'middle'
  const tokenLines = tokenise(options.code, options.language)
  tokenLines.forEach((tokens, index) => {
    const y = padding + chromeHeight + 16 + index * lineHeight + lineHeight / 2
    if (lineNumbers) {
      ctx.fillStyle = theme.gutter
      ctx.textAlign = 'right'
      ctx.fillText(String(index + 1), padding + gutterWidth, y)
    }
    ctx.textAlign = 'left'
    let x = padding + 24 + gutterWidth
    for (const token of tokens) {
      ctx.fillStyle = theme.colors[token.kind]
      ctx.fillText(token.text, x, y)
      x += ctx.measureText(token.text).width
    }
  })
  return layout
}

export const CODE_SAMPLE = `export async function fetchOrders(customerId, status) {
  const response = await fetch(\`/api/orders?customer=\${customerId}\`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    // The caller decides what an empty list means; we only report.
    throw new Error(\`Orders request failed: \${response.status}\`);
  }

  const orders = await response.json();
  return status ? orders.filter((order) => order.status === status) : orders;
}`
