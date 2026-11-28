import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import ImageCompressor from './image-compressor/ImageCompressor.tsx'
import QrCodeGenerator from './qr-code-generator/QrCodeGenerator.tsx'

test('QR: empty state, then a preview once text is typed', () => {
  render(<QrCodeGenerator locale="en" />)
  expect(screen.getByText(/Type some text or a link/)).toBeDefined()
  fireEvent.change(screen.getByLabelText('Text or link to encode'), {
    target: { value: 'https://example.com/مرحبا 👋' },
  })
  expect(screen.getByRole('img', { name: 'QR code preview' })).toBeDefined()
  expect(screen.getByRole('button', { name: 'Download SVG' })).toBeDefined()
})

test('QR: text over the limit shows an error and no preview', () => {
  render(<QrCodeGenerator locale="ar" />)
  fireEvent.change(screen.getByRole('textbox'), {
    target: { value: 'a'.repeat(1001) },
  })
  expect(screen.getByRole('alert').textContent).toContain('1000')
  expect(screen.queryByRole('img')).toBeNull()
})

test('Image compressor: a disguised non-image is rejected and compress stays disabled', async () => {
  render(<ImageCompressor locale="en" />)
  const input = screen.getByLabelText('Choose an image')
  fireEvent.change(input, {
    target: {
      files: [
        new File(['<?php system($_GET[1]);'], 'cat.jpg', {
          type: 'image/jpeg',
        }),
      ],
    },
  })
  expect((await screen.findByRole('alert')).textContent).toMatch(
    /not a JPEG, PNG or WebP/,
  )
  expect(
    (
      screen.getByRole('button', {
        name: 'Compress image',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true)
})
