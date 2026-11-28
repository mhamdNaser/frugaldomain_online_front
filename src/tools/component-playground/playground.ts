/** Pure helpers for the component playground (no DOM, unit-tested). */

export type Dir = 'ltr' | 'rtl'
export type Theme = 'light' | 'dark'

/** Largest document sent to the preview frame (sandbox.html enforces the same). */
export const MAX_PREVIEW_BYTES = 500 * 1024
/** Largest file accepted by "Open file". */
export const MAX_FILE_BYTES = 500 * 1024
/** Hard cap on the editor, so a huge paste cannot freeze the tab. */
export const MAX_EDITOR_CHARS = 1_000_000

export const byteLength = (text: string) =>
  new TextEncoder().encode(text).length

/**
 * Sets dir and data-theme on the document's own <html> element (or wraps a
 * fragment in one), which is how the library's templates expect to be told.
 */
export function buildDocument(source: string, dir: Dir, theme: Theme): string {
  const htmlTag = /<html(\s[^>]*)?>/i
  if (htmlTag.test(source))
    return source.replace(htmlTag, (_whole, attributes: string = '') => {
      const kept = attributes
        .replace(/\sdir\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
        .replace(/\sdata-theme\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      return `<html${kept} dir="${dir}" data-theme="${theme}">`
    })
  return `<!doctype html><html dir="${dir}" data-theme="${theme}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>${source}</body></html>`
}

export interface RenderMessage {
  type: 'render'
  html: string
  dir: Dir
}

/** The message for public/components/sandbox.html, or null when too large. */
export function renderMessage(html: string, dir: Dir): RenderMessage | null {
  if (byteLength(html) > MAX_PREVIEW_BYTES) return null
  return { type: 'render', html, dir }
}

/**
 * Posts the render message to the sandboxed frame. Target '*' is required:
 * the frame has an opaque origin (CSP sandbox), so no origin string matches.
 * The payload is only the visitor's own markup.
 */
export function postRender(
  target: Pick<Window, 'postMessage'> | null | undefined,
  message: RenderMessage,
): boolean {
  if (!target) return false
  target.postMessage(message, '*')
  return true
}

export const lineCount = (text: string) =>
  text === '' ? 0 : text.split('\n').length

export const SAMPLE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pricing cards</title>
<style>
  :root {
    --ink: #0f172a; --muted: #64748b; --line: #e2e8f0;
    --surface: #ffffff; --canvas: #f8fafc; --accent: #0ea5e9;
  }
  [data-theme="dark"] {
    --ink: #e2e8f0; --muted: #94a3b8; --line: #1e293b;
    --surface: #0f172a; --canvas: #020617; --accent: #38bdf8;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 32px; background: var(--canvas); color: var(--ink);
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans Arabic", sans-serif;
  }
  .grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .card {
    background: var(--surface); border: 1px solid var(--line); border-radius: 16px;
    padding: 24px; display: flex; flex-direction: column; gap: 12px;
  }
  .card[data-featured] { border-color: var(--accent); box-shadow: 0 12px 30px rgb(14 165 233 / .12); }
  .name { margin: 0; font-size: 13px; font-weight: 700; text-transform: uppercase; color: var(--muted); }
  .price { margin: 0; font-size: 34px; font-weight: 800; }
  .price span { font-size: 14px; font-weight: 500; color: var(--muted); }
  ul { margin: 0; padding-inline-start: 18px; color: var(--muted); font-size: 14px; line-height: 1.9; }
  button {
    margin-block-start: auto; padding: 10px 16px; border-radius: 10px; border: 1px solid var(--line);
    background: transparent; color: inherit; font: inherit; font-weight: 600; cursor: pointer;
  }
  .card[data-featured] button { background: var(--accent); border-color: var(--accent); color: #fff; }
</style>
</head>
<body>
  <div class="grid">
    <article class="card">
      <p class="name">Starter</p>
      <p class="price">$0 <span>/ month</span></p>
      <ul><li>One project</li><li>Community support</li></ul>
      <button type="button">Choose Starter</button>
    </article>
    <article class="card" data-featured>
      <p class="name">Team</p>
      <p class="price">$24 <span>/ month</span></p>
      <ul><li>Ten projects</li><li>Priority support</li><li>Usage reports</li></ul>
      <button type="button">Choose Team</button>
    </article>
    <article class="card">
      <p class="name">Scale</p>
      <p class="price">$96 <span>/ month</span></p>
      <ul><li>Unlimited projects</li><li>SSO and audit log</li></ul>
      <button type="button">Talk to sales</button>
    </article>
  </div>
</body>
</html>
`
