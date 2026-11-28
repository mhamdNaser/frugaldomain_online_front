import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'
import OgImageGenerator from './OgImageGenerator.tsx'
import { fakeCanvas } from './testCanvas.ts'

let fake: ReturnType<typeof fakeCanvas>

beforeEach(() => {
  fake = fakeCanvas()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    () => fake.ctx as unknown as CanvasRenderingContext2D,
  )
})

test('prerenders the sample without style attributes', () => {
  const html = renderToString(<OgImageGenerator locale="ar" />)
  expect(html).not.toContain('style=')
  expect(html).toContain('أنجز أسرع')
})

test('Arabic sample is drawn right to left and the note says so', () => {
  render(<OgImageGenerator locale="ar" />)
  expect(
    screen.getByText('رُصد نص من اليمين إلى اليسار، فتُرتَّب البطاقة من اليمين.'),
  ).toBeDefined()
  const title = fake.calls.find(
    (c) => c.method === 'fillText' && String(c.args[0]).startsWith('أنجز'),
  )
  expect(title?.state.direction).toBe('rtl')
})

test('changing the size updates the canvas and the meta tags', () => {
  render(<OgImageGenerator locale="en" />)
  fireEvent.click(screen.getByLabelText('Square 1080×1080'))
  const canvas = screen.getByText(/^Social preview image:/) as HTMLCanvasElement
  expect(canvas.height).toBe(1080)
  expect(screen.getByText(/og:image:height" content="1080"/)).toBeDefined()

  fireEvent.change(screen.getByLabelText('Title'), {
    target: { value: 'Launch "day"' },
  })
  expect(screen.getByText(/content="Launch &quot;day&quot;"/)).toBeDefined()
})
