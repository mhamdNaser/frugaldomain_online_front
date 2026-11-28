import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'
import FaviconGenerator from './FaviconGenerator.tsx'

beforeEach(() => {
  // jsdom has no canvas; drawing is skipped when there is no context.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

test('prerenders without style attributes', () => {
  const html = renderToString(<FaviconGenerator locale="en" />)
  expect(html).not.toContain('style=')
  expect(html).toContain('favicon-16x16.png')
})

test('lists every output, the link tags and the manifest', () => {
  render(<FaviconGenerator locale="en" />)
  for (const name of [
    'favicon.ico',
    'apple-touch-icon.png',
    'icon-maskable-512.png',
  ])
    expect(screen.getByText(`${name} preview`).tagName).toBe('CANVAS')
  expect(
    screen.getByRole('button', { name: 'Download favicon.ico' }),
  ).toBeDefined()
  fireEvent.change(screen.getByLabelText('App name'), {
    target: { value: 'Acme Store' },
  })
  expect(screen.getByText(/"name": "Acme Store"/)).toBeDefined()
  expect(screen.getByText(/rel="apple-touch-icon"/)).toBeDefined()
})

test('a disguised file is rejected (Arabic)', async () => {
  render(<FaviconGenerator locale="ar" />)
  const input = screen.getByLabelText('اختر شعارًا')
  fireEvent.change(input, {
    target: {
      files: [new File(['<?php echo 1;'], 'logo.png', { type: 'image/png' })],
    },
  })
  expect((await screen.findByRole('alert')).textContent).toBe(
    'هذا الملف ليس صورة PNG أو JPEG أو WebP أو SVG.',
  )
})

test('text mode offers a text field and colour', () => {
  render(<FaviconGenerator locale="en" />)
  fireEvent.click(
    screen.getByLabelText('Text or emoji', { selector: 'input[type=radio]' }),
  )
  const field = screen.getByLabelText('Text or emoji', {
    selector: 'input:not([type=radio])',
  }) as HTMLInputElement
  expect(field.value).toBe('F')
  expect(screen.getByLabelText('Text colour')).toBeDefined()
})
