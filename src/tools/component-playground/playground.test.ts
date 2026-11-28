import { expect, test, vi } from 'vitest'
import {
  buildDocument,
  lineCount,
  MAX_PREVIEW_BYTES,
  postRender,
  renderMessage,
  SAMPLE,
} from './playground.ts'

test('buildDocument rewrites dir and data-theme on the existing <html>', () => {
  const out = buildDocument(
    '<!doctype html><html lang="en" dir="ltr" data-theme=\'light\'><body>x</body></html>',
    'rtl',
    'dark',
  )
  expect(out).toBe(
    '<!doctype html><html lang="en" dir="rtl" data-theme="dark"><body>x</body></html>',
  )
  // Other attributes that merely contain "dir" are kept.
  expect(buildDocument('<html data-dir="a">', 'ltr', 'light')).toBe(
    '<html data-dir="a" dir="ltr" data-theme="light">',
  )
})

test('buildDocument wraps a fragment in a full document', () => {
  const out = buildDocument('<button>Hi</button>', 'ltr', 'light')
  expect(out).toMatch(/^<!doctype html><html dir="ltr" data-theme="light">/)
  expect(out).toContain('<body><button>Hi</button></body>')
})

test('renderMessage enforces the 500 KB limit in bytes', () => {
  expect(renderMessage('<p>ok</p>', 'rtl')).toEqual({
    type: 'render',
    html: '<p>ok</p>',
    dir: 'rtl',
  })
  expect(renderMessage('a'.repeat(MAX_PREVIEW_BYTES), 'ltr')).not.toBeNull()
  expect(renderMessage('a'.repeat(MAX_PREVIEW_BYTES + 1), 'ltr')).toBeNull()
  // Arabic letters are 2 bytes each in UTF-8.
  expect(renderMessage('ب'.repeat(MAX_PREVIEW_BYTES / 2 + 1), 'ltr')).toBeNull()
})

test("postRender posts to the frame window with target '*'", () => {
  const target = { postMessage: vi.fn() }
  const message = renderMessage('<p>x</p>', 'ltr')!
  expect(postRender(target, message)).toBe(true)
  expect(target.postMessage).toHaveBeenCalledWith(message, '*')
  expect(postRender(null, message)).toBe(false)
})

test('the sample is deterministic and themable', () => {
  expect(SAMPLE).toContain('[data-theme="dark"]')
  expect(SAMPLE).not.toMatch(/https?:\/\//)
  expect(lineCount('a\nb')).toBe(2)
  expect(lineCount('')).toBe(0)
})
