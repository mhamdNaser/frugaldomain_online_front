import { act, fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import ComponentLibrary from '../component-library/ComponentLibrary.tsx'
import ComponentPlayground from './ComponentPlayground.tsx'
import { SAMPLE } from './playground.ts'

const fetchMock = vi.fn(
  async () =>
    new Response('<!doctype html><html lang="en"><body>Library</body></html>'),
)

beforeEach(() => {
  history.replaceState(null, '', '/en/tools/component-playground')
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockClear()
})

test('prerendered HTML has no iframe and no style attributes', () => {
  for (const locale of ['en', 'ar'] as const) {
    const html =
      renderToString(<ComponentPlayground locale={locale} />) +
      renderToString(<ComponentLibrary locale={locale} />)
    expect(html).not.toContain('<iframe')
    expect(html).not.toMatch(/\sstyle="/)
  }
})

test('starts with the sample in a sandboxed frame', () => {
  render(<ComponentPlayground locale="en" />)
  const editor = screen.getByLabelText(
    'Component source (one HTML file)',
  ) as HTMLTextAreaElement
  expect(editor.value).toBe(SAMPLE)
  expect(editor.getAttribute('dir')).toBe('ltr')
  const frame = screen.getByTitle('Live preview of your component')
  expect(frame.getAttribute('src')).toBe('/components/sandbox.html')
  expect(frame.getAttribute('sandbox')).toBe('allow-scripts')

  fireEvent.change(editor, { target: { value: '<p>Hi</p>' } })
  expect(screen.getByText('Lines: 1 · ⁨9 B⁩')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Load the sample' }))
  expect(editor.value).toBe(SAMPLE)
})

test('pauses the preview above 500 KB', () => {
  render(<ComponentPlayground locale="en" />)
  fireEvent.change(screen.getByLabelText('Component source (one HTML file)'), {
    target: { value: 'a'.repeat(600 * 1024) },
  })
  expect(screen.getByRole('alert').textContent).toMatch(/larger than 500 KB/)
})

test('#c= loads a library template (Arabic UI)', async () => {
  history.replaceState(
    null,
    '',
    '/ar/tools/component-playground#c=users-directory-table',
  )
  render(<ComponentPlayground locale="ar" />)
  await act(async () => {})
  expect(fetchMock).toHaveBeenCalledWith(
    '/components/users-directory-table/template.html',
  )
  const editor = screen.getByLabelText(
    'كود المكوّن (ملف HTML واحد)',
  ) as HTMLTextAreaElement
  expect(editor.value).toContain('<body>Library</body>')
  expect(
    screen.getByText('حُمّل «users-directory-table» من مكتبة المكوّنات.'),
  ).toBeDefined()
})

test('a failed library load is announced', async () => {
  fetchMock.mockImplementationOnce(
    async () => new Response('nope', { status: 404 }),
  )
  history.replaceState(null, '', '/en/tools/component-playground#c=missing-one')
  render(<ComponentPlayground locale="en" />)
  await act(async () => {})
  expect(screen.getByRole('alert').textContent).toMatch(
    /Could not load “missing-one”/,
  )
})
