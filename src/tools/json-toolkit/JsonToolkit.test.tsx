import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import JsonToolkit from './JsonToolkit.tsx'

test('shows the sample as valid and formats it', () => {
  render(<JsonToolkit locale="en" />)
  expect(screen.getByText('Valid JSON')).toBeDefined()
  const out = screen.getByLabelText('Output', { selector: 'pre' })
  expect(out.textContent).toContain('"order": {')
})

test('reports the error position and converts to YAML', () => {
  render(<JsonToolkit locale="en" />)
  fireEvent.change(screen.getByLabelText('Your JSON'), {
    target: { value: '{\n  "a": 1,\n}' },
  })
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('Trailing comma')
  expect(alert.textContent).toContain('Line 3, column 1')

  fireEvent.change(screen.getByLabelText('Your JSON'), {
    target: { value: '{"a": "yes"}' },
  })
  fireEvent.click(screen.getByLabelText('YAML'))
  expect(screen.getByLabelText('Output', { selector: 'pre' }).textContent).toBe(
    'a: "yes"',
  )
})

test('Arabic: compare mode lists differences by path', () => {
  render(<JsonToolkit locale="ar" />)
  fireEvent.click(screen.getByLabelText('مقارنة'))
  expect(screen.getByText(/^الفروق: [5٥]$/)).toBeDefined()
  const list = screen.getByLabelText('الفروق حسب المسار')
  expect(list.textContent).toContain('~ order.status: "shipped" → "delivered"')
  expect(list.querySelectorAll('.diff-line.add').length).toBe(2)
})
