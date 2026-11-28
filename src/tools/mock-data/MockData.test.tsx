import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import MockData from './MockData.tsx'

test('prerender is deterministic', () => {
  expect(renderToString(<MockData locale="en" />)).toBe(
    renderToString(<MockData locale="en" />),
  )
})

test('English UI: columns, row limit and a new random seed', () => {
  const { container } = render(<MockData locale="en" />)
  const pre = () =>
    (container.querySelector('textarea') as HTMLTextAreaElement).value
  const first = pre()
  expect(JSON.parse(first)).toHaveLength(20)

  fireEvent.click(screen.getByRole('button', { name: 'Remove Email' }))
  expect(pre()).not.toContain('"email"')
  fireEvent.click(screen.getByRole('button', { name: 'Company' }))
  expect(pre()).toContain('"company"')

  fireEvent.change(screen.getByLabelText('Rows'), {
    target: { value: '20000' },
  })
  expect(screen.getByRole('alert').textContent).toContain('10,000')
  expect(
    (
      screen.getByRole('button', {
        name: 'Download .json',
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true)

  fireEvent.change(screen.getByLabelText('Rows'), { target: { value: '3' } })
  const before = pre()
  fireEvent.click(screen.getByRole('button', { name: 'New random seed' }))
  expect(pre()).not.toBe(before)
  expect(JSON.parse(pre())).toHaveLength(3)
})

test('Arabic UI switches to CSV', () => {
  const { container } = render(<MockData locale="ar" />)
  fireEvent.click(screen.getByLabelText('CSV'))
  expect(
    (container.querySelector('textarea') as HTMLTextAreaElement).value,
  ).toMatch(/^id,fullName,email,phone,city,jobTitle,createdAt\r?\n1,/)
  expect(screen.getByText(/BOM/)).toBeDefined()
  expect(screen.getByRole('button', { name: 'تنزيل ‎.csv‎' })).toBeDefined()
})
