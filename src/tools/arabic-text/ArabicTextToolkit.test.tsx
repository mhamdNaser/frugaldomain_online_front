import { renderToString } from 'react-dom/server'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import ArabicTextToolkit from './ArabicTextToolkit.tsx'

test('Arabic: the sample is cleaned with the training preset; text areas use dir=auto', () => {
  render(<ArabicTextToolkit locale="ar" />)
  const input = screen.getByLabelText('نصّك')
  const output = screen.getByLabelText('النص المنظَّف') as HTMLTextAreaElement
  expect(input.getAttribute('dir')).toBe('auto')
  expect(output.getAttribute('dir')).toBe('auto')
  expect(
    screen
      .getByRole('button', { name: 'مجموعة تدريب' })
      .getAttribute('aria-pressed'),
  ).toBe('true')
  expect(output.value).not.toMatch(/[ً-ٟـ]/)
  expect(screen.getByText('عُثر على أحرف خفية')).toBeDefined()
})

test('ticking an operation updates the result and the preset; reveal shows codes', () => {
  render(<ArabicTextToolkit locale="en" />)
  fireEvent.click(screen.getByRole('button', { name: 'Nothing selected' }))
  const output = screen.getByLabelText('Cleaned text') as HTMLTextAreaElement
  fireEvent.change(screen.getByLabelText('Your text'), {
    target: { value: 'مُحَمَّد\u200F' },
  })
  expect(screen.getByText(/^Nothing changed/)).toBeDefined()
  fireEvent.click(screen.getByLabelText(/Remove diacritics/))
  expect(output.value).toBe('محمد\u200F')
  expect(screen.getByText('1 operation changed the text:')).toBeDefined()
  fireEvent.click(screen.getByLabelText('Show invisible characters as codes'))
  expect(output.value).toBe('محمد[U+200F]')
})

test('prerenders the same in both locales without inline styles', () => {
  for (const locale of ['en', 'ar'] as const) {
    const html = renderToString(<ArabicTextToolkit locale={locale} />)
    expect(html).not.toMatch(/style=/)
    expect(renderToString(<ArabicTextToolkit locale={locale} />)).toBe(html)
  }
})
