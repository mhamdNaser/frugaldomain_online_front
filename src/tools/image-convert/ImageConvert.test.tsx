import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import JpgToPng from '../jpg-to-png/JpgToPng.tsx'
import PngToWebp from '../png-to-webp/PngToWebp.tsx'
import type { ConvertRequest } from './convert.worker.ts'
import { jpeg, png } from './testImages.ts'

const requests: ConvertRequest[] = []

class FakeWorker {
  onmessage: ((e: MessageEvent) => void) | null = null
  onerror: (() => void) | null = null
  postMessage(request: ConvertRequest) {
    requests.push(request)
    setTimeout(() =>
      this.onmessage?.({
        data: {
          id: request.id,
          ok: true,
          blob: new Blob([new Uint8Array(10)], { type: request.to }),
          width: 4,
          height: 3,
        },
      } as MessageEvent),
    )
  }
  terminate() {}
}

beforeEach(() => {
  requests.length = 0
  vi.stubGlobal('Worker', FakeWorker)
  URL.createObjectURL = vi.fn(() => 'blob:test')
  URL.revokeObjectURL = vi.fn()
})
afterEach(() => vi.unstubAllGlobals())

const pick = (label: string, files: File[]) =>
  fireEvent.change(screen.getByLabelText(label), { target: { files } })

test('prerender has no style attributes', () => {
  const html = renderToString(<PngToWebp locale="ar" />)
  expect(html).not.toContain('style=')
  expect(html).toContain('WebP')
})

test('JPG to PNG: converts valid files, rejects a PNG by content', async () => {
  render(<JpgToPng locale="en" />)
  expect(screen.queryByLabelText(/Quality/)).toBeNull() // PNG is lossless
  pick('Choose JPG files', [
    new File([jpeg(40, 30)], 'a.jpg'),
    new File([png(40, 30)], 'b.jpg'),
  ])
  expect(await screen.findByText('This is a PNG image, not JPG.')).toBeDefined()

  fireEvent.click(screen.getByRole('button', { name: 'Convert 1 to PNG' }))
  expect(
    await screen.findByRole('button', { name: 'Download a.png' }),
  ).toBeDefined()
  expect(requests).toHaveLength(1)
  expect(requests[0]!.to).toBe('image/png')
  expect(screen.getByText(/4 × 3 px/)).toBeDefined()
})

test('PNG to WebP (Arabic): quality reaches the worker', async () => {
  render(<PngToWebp locale="ar" />)
  fireEvent.change(screen.getByLabelText('الجودة: 85%'), {
    target: { value: '60' },
  })
  pick('اختر ملفات PNG', [new File([png(8, 8)], 'logo.png')])
  const button = await screen.findByRole('button', { name: 'تحويل 1 إلى WebP' })
  fireEvent.click(button)
  await screen.findByRole('button', { name: 'تنزيل logo.webp' })
  expect(requests[0]).toMatchObject({ to: 'image/webp', quality: 0.6 })
})

test('stops at the file limit', async () => {
  render(<PngToWebp locale="en" />)
  pick(
    'Choose PNG files',
    Array.from({ length: 22 }, (_, i) => new File([png(2, 2)], `${i}.png`)),
  )
  expect((await screen.findByRole('alert')).textContent).toMatch(
    /2 more files were not added/,
  )
  expect(
    await screen.findByRole('button', { name: 'Convert 20 to WebP' }),
  ).toBeDefined()
})
