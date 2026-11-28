import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { expect, test } from 'vitest'
import CronBuilder from './CronBuilder.tsx'

test('prerender shows the description but no clock-dependent run times', () => {
  const html = renderToString(<CronBuilder locale="en" />)
  expect(html).toContain('Every 15 minutes during hours 9 to 17')
  expect(html).toContain('Calculating run times')
  expect(html).not.toContain('style=')
})

test('presets, per-field edits and run times (English)', async () => {
  render(<CronBuilder locale="en" />)
  fireEvent.click(screen.getByRole('button', { name: 'Every day at 03:00' }))
  expect(
    (screen.getByLabelText('Cron expression') as HTMLInputElement).value,
  ).toBe('0 3 * * *')
  expect(screen.getByText('At 03:00 every day.')).toBeDefined()
  // The other language is shown too.
  expect(screen.getByText('الساعة 03:00 كل يوم.')).toBeDefined()

  fireEvent.change(screen.getByLabelText('Hour'), { target: { value: '4' } })
  expect(
    (screen.getByLabelText('Cron expression') as HTMLInputElement).value,
  ).toBe('0 4 * * *')

  fireEvent.click(screen.getByLabelText('UTC'))
  const items = await screen.findAllByRole('listitem')
  const times = items.filter((li) => li.querySelector('time'))
  expect(times).toHaveLength(10)
  expect(times[0]!.textContent).toMatch(/04:00/)
})

test('invalid expression shows an Arabic error', () => {
  render(<CronBuilder locale="ar" />)
  fireEvent.change(screen.getByLabelText('تعبير cron'), {
    target: { value: '0 0 0 * * *' },
  })
  expect(screen.getByRole('alert').textContent).toContain('ستة حقول')
  expect(screen.getByText('صحّح التعبير لترى متى يعمل.')).toBeDefined()
})
