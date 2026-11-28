import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, test } from 'vitest'
import { safePageLocation } from './analytics.ts'
import { ConsentBanner } from './pages/ConsentBanner.tsx'

const gaScript = () =>
  document.querySelector('script[src*="googletagmanager.com/gtag/js"]')

beforeEach(() => {
  localStorage.clear()
  gaScript()?.remove()
  delete window.gtag
  delete window.dataLayer
})

test('no id configured means no banner and nothing loaded', () => {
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

test('a GTM container id loads gtm.js (only after consent) with ads consent denied', () => {
  render(<ConsentBanner locale="en" measurementId="GTM-KW3M9GC5" />)
  expect(document.querySelector('script[src*="gtm.js"]')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Allow analytics' }))

  expect(
    document.querySelector('script[src*="gtm.js?id=GTM-KW3M9GC5"]'),
  ).not.toBeNull()
  const consent = window.dataLayer!.find(
    (e) => (e as IArguments)[0] === 'consent',
  ) as IArguments
  expect(consent[2]).toMatchObject({
    ad_storage: 'denied',
    analytics_storage: 'granted',
  })
  expect(window.dataLayer).toContainEqual(
    expect.objectContaining({ event: 'gtm.js' }),
  )
  document.querySelector('script[src*="gtm.js"]')?.remove()
})
