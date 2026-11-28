import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'
import { fakeCanvas } from '../og-image/testCanvas.ts'
import CodeImage from './CodeImage.tsx'

beforeEach(() => {
  const fake = fakeCanvas()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => fake.ctx as unknown as CanvasRenderingContext2D,
  )
})

test('prerenders without style attributes', () => {
  const html = renderToString(<CodeImage locale="en" />)
  expect(html).not.toContain('style=')
  expect(html).toContain('fetchOrders')
})

test('renders the sample and reports its size; copy is hidden without clipboard support', () => {
  render(<CodeImage locale="en" />)
  expect(screen.getByText(/exported at 2×/)).toBeDefined()
  expect(
    (screen.getByRole('button', { name: 'Download PNG' }) as HTMLButtonElement)
      .disabled,
  ).toBe(false)
  expect(screen.queryByRole('button', { name: 'Copy image' })).toBeNull()
  expect(screen.getByText(/cannot copy images/)).toBeDefined()
})

test('copy button appears when the clipboard can take images (Arabic)', () => {
  vi.stubGlobal('ClipboardItem', vi.fn())
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { write: vi.fn(), writeText: vi.fn() },
  })
  render(<CodeImage locale="ar" />)
  expect(screen.getByRole('button', { name: 'انسخ الصورة' })).toBeDefined()
  vi.unstubAllGlobals()
})

test('too much code shows an alert and disables download', () => {
  render(<CodeImage locale="en" />)
  fireEvent.change(screen.getByLabelText('Code to render'), {
    target: { value: 'x\n'.repeat(600) },
  })
  expect(screen.getByRole('alert').textContent).toMatch(/longer than/)
  expect(
    (screen.getByRole('button', { name: 'Download PNG' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
})
