import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import SpinWheel from './SpinWheel.tsx'

beforeEach(() => {
  localStorage.clear()
  // Reduced motion: the result is applied instantly (no animation frames in tests).
  vi.stubGlobal('matchMedia', () => ({ matches: true }))
})

test('spins, shows a winner from the list, and the fairness proof verifies', async () => {
  render(<SpinWheel locale="en" />)
  const names = ['Max', 'Anna', 'Lisa', 'Tom', 'Sarah', 'Ben']

  fireEvent.click(screen.getByRole('button', { name: 'Spin the wheel' }))

  const result = await screen.findByText('Winner')
  const winner = result.parentElement!.querySelector('strong')!.textContent!
  expect(names).toContain(winner)

  fireEvent.click(screen.getByRole('tab', { name: 'Fairness' }))
  // Fingerprint and the revealed seed: two different 64-hex values.
  const hexes = screen.getAllByText(/^[0-9a-f]{64}$/, { selector: 'dd' })
  expect(hexes).toHaveLength(2)
  expect(hexes[0]!.textContent).not.toBe(hexes[1]!.textContent)
  fireEvent.click(screen.getByRole('button', { name: 'Verify this result' }))
  expect(await screen.findByText(/^Verified:/)).toBeDefined()
})

test('elimination mode removes each winner from the wheel', async () => {
  render(<SpinWheel locale="en" />)
  fireEvent.click(screen.getByRole('tab', { name: 'Options' }))
  fireEvent.click(screen.getByLabelText(/Elimination mode/))
  fireEvent.click(screen.getByRole('tab', { name: 'Entries' }))

  fireEvent.click(screen.getByRole('button', { name: 'Spin the wheel' }))
  await screen.findByText('Winner')

  expect(screen.getByText('5 of 100 entries')).toBeDefined()
  expect(
    screen.getByRole('button', { name: 'Restore removed entries' }),
  ).toBeDefined()
})

test('entries can be added; spinning needs at least two', () => {
  render(<SpinWheel locale="ar" />)
  fireEvent.click(screen.getByRole('button', { name: 'مسح' }))
  expect(screen.getByText('أضف خيارين على الأقل للتدوير.')).toBeDefined()
  expect(
    (screen.getByRole('button', { name: 'أدر العجلة' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)

  const input = screen.getByLabelText('أضف خيارًا…')
  fireEvent.change(input, { target: { value: 'سارة' } })
  fireEvent.submit(input.closest('form')!)
  fireEvent.change(input, { target: { value: 'عمر' } })
  fireEvent.submit(input.closest('form')!)

  expect(screen.getByText('2 من 100 خيار')).toBeDefined()
  expect(
    (screen.getByRole('button', { name: 'أدر العجلة' }) as HTMLButtonElement)
      .disabled,
  ).toBe(false)
})
