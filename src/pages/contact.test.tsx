import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../App.tsx'

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo) =>
      Promise.resolve(
        String(input).includes('csrf-cookie')
          ? new Response(null, { status: 204 })
          : new Response(JSON.stringify({ message: 'ok' }), { status: 202 }),
      ),
    ),
  )
})
afterEach(() => vi.unstubAllGlobals())

test('contact form sends the message (with an empty honeypot) and confirms', async () => {
  render(<App route={{ kind: 'page', locale: 'en', page: 'contact' }} />)

  fireEvent.change(await screen.findByLabelText('Name'), {
    target: { value: 'Lina' },
  })
  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'lina@example.com' },
  })
  fireEvent.change(screen.getByLabelText('Subject'), {
    target: { value: 'Idea' },
  })
  fireEvent.change(screen.getByLabelText('Message'), {
    target: { value: 'Please add a PDF compressor.' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))

  expect(await screen.findByText(/your message was sent/)).toBeDefined()
  const [, init] = vi
    .mocked(fetch)
    .mock.calls.find(([url]) => String(url).endsWith('/api/v1/contact'))!
  expect(JSON.parse(String(init?.body))).toMatchObject({
    name: 'Lina',
    locale: 'en',
    website: '',
  })
})

test('contact page shows the email and the developer profiles', async () => {
  render(<App route={{ kind: 'page', locale: 'ar', page: 'contact' }} />)
  const email = await screen.findByRole('link', {
    name: 'info@frugaldomain.online',
  })
  expect(email.getAttribute('href')).toBe('mailto:info@frugaldomain.online')
  expect(
    screen.getAllByRole('link', { name: 'GitHub' })[0]!.getAttribute('href'),
  ).toBe('https://github.com/mhamdNaser')
})
