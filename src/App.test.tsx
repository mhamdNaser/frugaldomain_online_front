import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { App } from './App.tsx'

test('home page lists every tool and links to the other language', () => {
  render(<App route={{ kind: 'home', locale: 'en' }} />)
  expect(screen.getByRole('heading', { level: 1 })).toBeDefined()
  expect(
    screen
      .getAllByRole('link', { name: 'Image compressor' })[0]!
      .getAttribute('href'),
  ).toBe('/en/tools/image-compressor')
  expect(
    screen.getByRole('link', { name: 'العربية' }).getAttribute('href'),
  ).toBe('/ar/')
})

test('Arabic tool page shows its content sections in Arabic', async () => {
  render(
    <App route={{ kind: 'tool', locale: 'ar', slug: 'qr-code-generator' }} />,
  )
  expect(
    screen.getByRole('heading', { level: 1, name: 'مولّد رموز QR' }),
  ).toBeDefined()
  expect(
    await screen.findByRole('heading', { name: 'أسئلة شائعة' }),
  ).toBeDefined()
})

test('unknown route renders the bilingual 404', () => {
  render(<App route={null} />)
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeDefined()
  expect(
    screen.getByRole('heading', { name: 'الصفحة غير موجودة' }),
  ).toBeDefined()
})
