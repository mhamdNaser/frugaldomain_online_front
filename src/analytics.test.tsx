import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, test } from 'vitest'
import { gaMeasurementId, safePageLocation } from './analytics.ts'
import { ConsentBanner } from './pages/ConsentBanner.tsx'

const gaScript = () =>
  document.querySelector('script[src*="googletagmanager.com/gtag/js"]')

beforeEach(() => {
  localStorage.clear()
  gaScript()?.remove()
  delete window.gtag
  delete window.dataLayer
})

test('analytics is off unless a measurement id is configured', () => {
  expect(gaMeasurementId).toBeNull()
  const { container } = render(
    <ConsentBanner locale="en" measurementId={null} />,
  )
  expect(container.innerHTML).toBe('')
})

test('never sends query strings (reset tokens, emails) to Google', () => {
  expect(
    safePageLocation(
      'https://frugaldomain.online/en/account/reset-password?token=secret&email=a%40b.co#x',
    ),
  ).toBe('https://frugaldomain.online/en/account/reset-password')
})

test('nothing loads until the visitor accepts', () => {
  render(<ConsentBanner locale="en" measurementId="G-TEST1234" />)
  expect(gaScript()).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Allow analytics' }))

  expect(gaScript()).not.toBeNull()
  expect(localStorage.getItem('fd:analytics-consent')).toBe('granted')
  const config = window.dataLayer!.find(
    (entry) => (entry as IArguments)[0] === 'config',
  ) as IArguments
  expect(config[2]).toMatchObject({
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })
})

test('declining stores the choice and loads nothing; settings can reopen it', () => {
  render(<ConsentBanner locale="ar" measurementId="G-TEST1234" />)

  fireEvent.click(screen.getByRole('button', { name: 'لا، شكرًا' }))

  expect(gaScript()).toBeNull()
  expect(localStorage.getItem('fd:analytics-consent')).toBe('denied')
  fireEvent.click(
    screen.getByRole('button', { name: 'إعدادات ملفات تعريف الارتباط' }),
  )
  expect(screen.getByRole('button', { name: 'اسمح بالتحليلات' })).toBeDefined()
})
