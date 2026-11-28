/**
 * Canvas drawing shared by the Open Graph image and code image tools: font
 * stacks, a word-wrapper, direction detection and the social card renderer.
 * Browser-only at call time (canvas); every function is called from effects
 * or handlers, never during render.
 */

export const MONO =
  "ui-monospace, 'SFMono-Regular', 'Cascadia Mono', 'JetBrains Mono', Menlo, Consolas, monospace"
export const SANS =
  "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, 'Noto Sans Arabic', 'Segoe UI Emoji', sans-serif"

export function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + width, y, x + width, y + height, r)
  ctx.arcTo(x + width, y + height, x, y + height, r)
  ctx.arcTo(x, y + height, x, y, r)
  ctx.arcTo(x, y, x + width, y, r)
  ctx.closePath()
}

/** Greedy word wrap; a single word wider than the line is broken by characters. */
export function wrap(
  measure: (text: string) => number,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word
      if (measure(candidate) <= maxWidth) {
        line = candidate
        continue
      }
      if (line) lines.push(line)
      line = ''
      if (measure(word) <= maxWidth) {
        line = word
        continue
      }
      for (const char of Array.from(word)) {
        if (line && measure(line + char) > maxWidth) {
          lines.push(line)
          line = ''
        }
        line += char
      }
    }
    lines.push(line)
  }
  return lines
}

const RTL_CHAR =
  /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u
const LTR_CHAR = /[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u

/** Direction of the first strong character; Arabic and Hebrew read right to left. */
export function textDirection(text: string): 'rtl' | 'ltr' {
  for (const char of text) {
    if (RTL_CHAR.test(char)) return 'rtl'
    if (LTR_CHAR.test(char)) return 'ltr'
  }
  return 'ltr'
}

export function canvasToPng(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

/* ------------------------------------------------------------ social card */

export type OgThemeId = 'ink' | 'sky' | 'paper' | 'sand'
export type OgSizeId = 'og' | 'square' | 'wide'

export interface OgTheme {
  id: OgThemeId
  from: string
  to: string
  text: string
  accent: string
}

export const OG_THEMES: readonly OgTheme[] = [
  {
    id: 'ink',
    from: '#0b1220',
    to: '#132a4a',
    text: '#ffffff',
    accent: '#38bdf8',
  },
  {
    id: 'sky',
    from: '#0ea5e9',
    to: '#1d4ed8',
    text: '#ffffff',
    accent: '#bae6fd',
  },
  {
    id: 'paper',
    from: '#f8fafc',
    to: '#e2e8f0',
    text: '#0f172a',
    accent: '#0284c7',
  },
  {
    id: 'sand',
    from: '#fef3c7',
    to: '#fcd34d',
    text: '#422006',
    accent: '#b45309',
  },
]

export const OG_SIZES: readonly {
  id: OgSizeId
  width: number
  height: number
}[] = [
  { id: 'og', width: 1200, height: 630 },
  { id: 'square', width: 1080, height: 1080 },
  { id: 'wide', width: 1600, height: 900 },
]

export interface OgOptions {
  title: string
  subtitle?: string
  eyebrow?: string
  site?: string
  theme?: OgThemeId
  size?: OgSizeId
  logo?: HTMLImageElement | null
}

export interface OgResult {
  width: number
  height: number
  direction: 'rtl' | 'ltr'
  titleLines: number
}

export function renderOgImage(
  canvas: HTMLCanvasElement,
  options: OgOptions,
): OgResult | null {
  const {
    title,
    subtitle = '',
    eyebrow = '',
    site = '',
    theme: themeId = 'ink',
    size: sizeId = 'og',
    logo = null,
  } = options
  const theme = OG_THEMES.find((t) => t.id === themeId) ?? OG_THEMES[0]!
  const size = OG_SIZES.find((s) => s.id === sizeId) ?? OG_SIZES[0]!
  const { width, height } = size

  canvas.width = width
  canvas.height = height
  // Resizing resets the context, so every property is set after it.
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  // The card reads in the direction of its own text, whichever site it was made on.
  const direction = textDirection(`${title}${subtitle}${eyebrow}`)
  const rtl = direction === 'rtl'
  ctx.direction = direction
  ctx.textAlign = rtl ? 'right' : 'left'
  const fromStart = (offset: number) => (rtl ? width - offset : offset)
  const measure = (text: string) => ctx.measureText(text).width

  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, theme.from)
  gradient.addColorStop(1, theme.to)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)

  // A faint grid, so a flat gradient does not read as an empty placeholder.
  ctx.strokeStyle = `${theme.text}12`
  ctx.lineWidth = 1
  for (let x = 0; x < width; x += 60) {
    ctx.beginPath()
    ctx.moveTo(x + 0.5, 0)
    ctx.lineTo(x + 0.5, height)
    ctx.stroke()
  }
  for (let y = 0; y < height; y += 60) {
    ctx.beginPath()
    ctx.moveTo(0, y + 0.5)
    ctx.lineTo(width, y + 0.5)
    ctx.stroke()
  }

  const margin = Math.round(width * 0.075)
  const lineWidth = width - margin * 2
  let cursor = margin + Math.round(height * 0.12)
  ctx.textBaseline = 'alphabetic'

  if (eyebrow) {
    const eyebrowSize = Math.round(height * 0.033)
    ctx.font = `700 ${eyebrowSize}px ${SANS}`
    ctx.fillStyle = theme.accent
    ctx.fillText(eyebrow.toUpperCase(), fromStart(margin), cursor)
    cursor += Math.round(eyebrowSize * 1.9)
  }

  // The title shrinks until it fits in four lines instead of overflowing.
  let titleSize = Math.round(height * 0.115)
  let titleLines: string[] = []
  for (let attempt = 0; attempt < 14; attempt++) {
    ctx.font = `800 ${titleSize}px ${SANS}`
    titleLines = wrap(measure, title, lineWidth)
    if (titleLines.length <= 4) break
    titleSize = Math.round(titleSize * 0.9)
  }
  titleLines = titleLines.slice(0, 6)
  ctx.fillStyle = theme.text
  for (const line of titleLines) {
    cursor += Math.round(titleSize * 1.12)
    ctx.fillText(line, fromStart(margin), cursor)
  }

  if (subtitle) {
    const subtitleSize = Math.round(height * 0.042)
    ctx.font = `400 ${subtitleSize}px ${SANS}`
    ctx.fillStyle = `${theme.text}cc`
    const lines = wrap(measure, subtitle, lineWidth).slice(0, 3)
    cursor += Math.round(subtitleSize * 0.4)
    for (const line of lines) {
      cursor += Math.round(subtitleSize * 1.4)
      ctx.fillText(line, fromStart(margin), cursor)
    }
  }

  // A domain or handle is Latin either way; set right to left, "@name" would
  // come out as "name@".
  ctx.direction = 'ltr'
  const footerY = height - margin
  const siteFont = `600 ${Math.round(height * 0.035)}px ${SANS}`
  let siteOffset = margin
  if (logo) {
    const logoSize = Math.round(height * 0.075)
    const w = logo.naturalWidth || logo.width || 1
    const h = logo.naturalHeight || logo.height || 1
    const logoWidth = Math.min(logoSize * (w / h), width * 0.3)
    ctx.drawImage(
      logo,
      rtl ? width - margin - logoWidth : margin,
      footerY - logoSize,
      logoWidth,
      logoSize,
    )
    siteOffset = margin + logoWidth + 18
  }
  if (site) {
    ctx.font = siteFont
    ctx.fillStyle = `${theme.text}dd`
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.fillText(site, fromStart(siteOffset), footerY - 6)
  }

  ctx.fillStyle = theme.accent
  ctx.fillRect(0, height - 10, width, 10)

  return { width, height, direction, titleLines: titleLines.length }
}

/** Escapes text for an HTML attribute value. */
export const escapeAttr = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

/** A host name for the example image URL; anything else becomes example.com. */
export function cleanHost(site: string): string {
  const host = site
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)
    ? host.toLowerCase()
    : 'example.com'
}

export function buildOgTags({
  title,
  subtitle,
  site,
  width,
  height,
}: {
  title: string
  subtitle: string
  site: string
  width: number
  height: number
}): string {
  return `<meta property="og:title" content="${escapeAttr(title.trim())}">
<meta property="og:description" content="${escapeAttr(subtitle.trim().slice(0, 200))}">
<meta property="og:image" content="https://${cleanHost(site)}/og-image.png">
<meta property="og:image:width" content="${width}">
<meta property="og:image:height" content="${height}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">`
}
