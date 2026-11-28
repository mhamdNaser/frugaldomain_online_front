import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { PAGE_SIZE, previewSrc } from './catalog.ts'
import ComponentLibrary from './ComponentLibrary.tsx'

const fetchMock = vi.fn(
  async () => new Response('<p>Hello <b>template</b></p>'),
)

beforeEach(() => {
  history.replaceState(null, '', '/en/tools/component-library')
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
  fetchMock.mockClear()
})

const cards = () => screen.getAllByRole('button', { name: /^Preview / })

test('shows a first page of cards, more on demand, and filters', () => {
  render(<ComponentLibrary locale="en" />)
  expect(screen.getByText('216 of 216 components')).toBeDefined()
  expect(cards()).toHaveLength(PAGE_SIZE)

  fireEvent.click(screen.getByRole('button', { name: /^Show more/ }))
  expect(cards()).toHaveLength(PAGE_SIZE * 2)

  fireEvent.click(screen.getByRole('button', { name: 'Forms (54)' }))
  expect(screen.getByText('54 of 216 components')).toBeDefined()
  expect(cards()).toHaveLength(PAGE_SIZE)

  fireEvent.change(screen.getByLabelText('Search components'), {
    target: { value: 'zzzz nothing' },
  })
  expect(screen.getByText('No component matches this search.')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
  expect(screen.getByText('216 of 216 components')).toBeDefined()
})

test('opening a card deep-links it, previews it sandboxed, and shows escaped code', async () => {
  render(<ComponentLibrary locale="en" />)
  fireEvent.click(
    screen.getByRole('button', { name: 'Preview Users directory table' }),
  )
  expect(location.hash).toBe('#c=users-directory-table')

  const frame = screen.getByTitle('Users directory table — live preview')
  expect(frame.getAttribute('sandbox')).toBe('allow-scripts')
  expect(frame.getAttribute('src')).toBe(
    '/components/users-directory-table/template.html',
  )
  fireEvent.click(screen.getByLabelText('RTL'))
  expect(
    screen
      .getByTitle('Users directory table — live preview')
      .getAttribute('src'),
  ).toBe('/components/users-directory-table/template.html?dir=rtl')

  expect(
    screen
      .getByRole('link', { name: 'Open in playground' })
      .getAttribute('href'),
  ).toBe('/en/tools/component-playground#c=users-directory-table')

  fireEvent.click(screen.getByRole('tab', { name: 'View code' }))
  expect(fetchMock).toHaveBeenCalledWith(
    '/components/users-directory-table/template.html',
  )
  // Shown as text: the markup is not parsed into elements.
  expect(await screen.findByText('<p>Hello <b>template</b></p>')).toBeDefined()
  expect(document.querySelector('.code-out b')).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: 'Close preview' }))
  expect(location.hash).toBe('')
  expect(screen.queryByRole('tab', { name: 'View code' })).toBeNull()
})

test('reads #c= after hydration, in Arabic', async () => {
  history.replaceState(null, '', '/ar/tools/component-library#c=pricing-cards')
  render(<ComponentLibrary locale="ar" />)
  await act(async () => {})
  expect(screen.getByRole('heading', { level: 2 }).textContent).toMatch(/[؀-ۿ]/)
  // Arabic visitors start with the right-to-left preview.
  expect(document.querySelector('iframe')?.getAttribute('src')).toMatch(
    /\?dir=rtl$/,
  )
  expect(screen.getByText('216 من 216 مكوّن')).toBeDefined()
})

test('previewSrc only adds the rtl switch', () => {
  expect(previewSrc('a-b', 'ltr')).toBe('/components/a-b/template.html')
  expect(previewSrc('a-b', 'rtl')).toBe('/components/a-b/template.html?dir=rtl')
})
