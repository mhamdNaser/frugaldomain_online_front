import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import AgentsMdGenerator from './AgentsMdGenerator.tsx'

test('preview follows the form and the format', () => {
  const { container } = render(<AgentsMdGenerator locale="en" />)
  const code = () =>
    container.querySelector<HTMLTextAreaElement>('textarea[readonly]')!.value
  expect(code()).toMatch(/^# Acme Platform/)

  fireEvent.change(screen.getByLabelText('Project name'), {
    target: { value: 'Shop' },
  })
  expect(code()).toMatch(/^# Shop\n/)

  fireEvent.click(screen.getByLabelText('CLAUDE.md'))
  expect(code()).toContain('## Working here')
  expect(
    screen.getByRole('button', { name: 'Download CLAUDE.md' }),
  ).toBeDefined()

  fireEvent.click(screen.getByRole('button', { name: 'Go' }))
  expect(code()).toContain('MySQL · Go\n')
  expect(screen.getByText(/≈ \d+ tokens/)).toBeDefined()
})

test('Arabic form: presets and translated rules, English file', () => {
  const { container } = render(<AgentsMdGenerator locale="ar" />)
  const code = () =>
    container.querySelector<HTMLTextAreaElement>('textarea[readonly]')!.value
  fireEvent.click(screen.getByRole('button', { name: 'تطبيق Next.js' }))
  expect(code()).toMatch(/^# Acme Web/)
  expect(code()).toContain('The package manager is **pnpm**')

  const box = screen.getByLabelText('تصديرات مسمّاة لا تصديرات افتراضية')
  expect((box as HTMLInputElement).checked).toBe(true)
  fireEvent.click(box)
  expect(code()).not.toContain('Named exports')
  expect(
    screen
      .getByRole('button', { name: 'تطبيق Next.js' })
      .getAttribute('aria-pressed'),
  ).toBe('false')
})
