import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import ToolSchemaBuilder from './ToolSchemaBuilder.tsx'

test('edits flow into the JSON and the review', () => {
  const { container } = render(<ToolSchemaBuilder locale="en" />)
  const json = () =>
    JSON.parse(
      container.querySelector<HTMLTextAreaElement>('textarea[readonly]')!.value,
    )
  expect(screen.getByText('This definition reads well.')).toBeDefined()
  expect(json()[0].input_schema.required).toEqual(['customer_id'])

  fireEvent.change(screen.getByLabelText('Name'), {
    target: { value: 'search orders' },
  })
  expect(
    screen.getByText('1 problem(s) would get the tool rejected or misused.'),
  ).toBeDefined()

  fireEvent.click(screen.getByLabelText('MCP'))
  expect(json().name).toBe('search orders')
  expect(json().inputSchema.type).toBe('object')
  expect(
    screen.getByRole('button', { name: 'Download tool.mcp.json' }),
  ).toBeDefined()

  fireEvent.click(screen.getByRole('button', { name: 'Remove customer_id' }))
  expect(json().inputSchema.required).toBeUndefined()
  expect(screen.getByText(/Nothing is required/)).toBeDefined()
})

test('Arabic: start empty, add a parameter', () => {
  const { container } = render(<ToolSchemaBuilder locale="ar" />)
  const json = () =>
    JSON.parse(
      container.querySelector<HTMLTextAreaElement>('textarea[readonly]')!.value,
    )
  fireEvent.click(screen.getByRole('button', { name: 'البدء من فراغ' }))
  expect(screen.getByText('الأداة بلا اسم.')).toBeDefined()
  expect(json()[0].name).toBe('unnamed_tool')

  fireEvent.click(screen.getByRole('button', { name: 'إضافة وسيط' }))
  fireEvent.change(screen.getByLabelText('اسم الوسيط'), {
    target: { value: 'city' },
  })
  fireEvent.click(screen.getByLabelText('إلزامي'))
  expect(json()[0].input_schema).toEqual({
    type: 'object',
    properties: { city: { type: 'string' } },
    required: ['city'],
  })
  expect(screen.getByRole('button', { name: 'إزالة city' })).toBeDefined()
})
