import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { MODELS } from './pricing.ts'
import TokenCalculator from './TokenCalculator.tsx'

test('estimates the sample, prices every model and shows the price date', () => {
  render(<TokenCalculator locale="en" />)
  expect(screen.getByLabelText('Text to measure')).toBeDefined()
  expect(screen.getByText(/^About \d+ tokens/)).toBeDefined()
  const table = screen.getByRole('table')
  // header row + one row per model
  expect(within(table).getAllByRole('row')).toHaveLength(MODELS.length + 1)
  expect(screen.getAllByText(/as of 2026-09-20/).length).toBeGreaterThan(0)
})

test('clearing the text gives zero tokens; provider filter narrows the table', () => {
  render(<TokenCalculator locale="en" />)
  fireEvent.click(screen.getByRole('button', { name: 'Clear' }))
  expect(screen.getByText(/^About 0/).textContent).toBe(
    'About 0 tokens (likely 0–0).',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Mistral' }))
  const rows = within(screen.getByRole('table')).getAllByRole('row')
  expect(rows).toHaveLength(4)
})

test('adds and removes a custom rate (Arabic)', () => {
  render(<TokenCalculator locale="ar" />)
  fireEvent.click(screen.getByText('أضف سعرك الخاص'))
  fireEvent.click(screen.getByRole('button', { name: 'أضف إلى الجدول' }))
  expect(screen.getByRole('alert').textContent).toContain('أدخل اسمًا')

  fireEvent.change(screen.getByLabelText('اسم النموذج'), {
    target: { value: 'My Llama' },
  })
  fireEvent.change(screen.getByLabelText('سعر المدخلات $ لكل مليون توكن'), {
    target: { value: '0.5' },
  })
  fireEvent.change(screen.getByLabelText('سعر المخرجات $ لكل مليون توكن'), {
    target: { value: '1.5' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'أضف إلى الجدول' }))
  const table = screen.getByRole('table')
  expect(within(table).getByText('My Llama')).toBeDefined()
  expect(within(table).getAllByText('سعرك الخاص')).toHaveLength(1)

  fireEvent.click(screen.getByRole('button', { name: 'إزالة My Llama' }))
  expect(within(table).queryByText('My Llama')).toBeNull()
})

test('Arabic sample is detected and the snippet switches provider', () => {
  render(<TokenCalculator locale="ar" />)
  fireEvent.change(screen.getByLabelText('النص المراد قياسه'), {
    target: { value: 'مرحبا بكم في هذه الصفحة' },
  })
  expect(screen.getByText(/النص عربي في معظمه/)).toBeDefined()
  fireEvent.click(screen.getByLabelText('Google'))
  expect(
    screen.getByText(/from google import genai/, { selector: 'code' }),
  ).toBeDefined()
})
