import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'

const user = (is_admin: boolean) => ({
  data: {
    id: 1,
    name: 'Ada',
    email: 'ada@example.com',
    email_verified: true,
    locale: 'en',
    is_admin,
  },
})
const stats = {
  data: {
    users_total: 1200,
    users_new_7d: 14,
    users_verified: 900,
    messages_unread: 3,
    failed_logins_24h: 0,
  },
}

function serve(routes: Record<string, unknown>) {
  vi.mocked(fetch).mockImplementation((input) => {
    const path = new URL(String(input), 'http://x').pathname
    const body = routes[path]
    return Promise.resolve(
      body === undefined
        ? new Response(JSON.stringify({ error: { code: 'forbidden' } }), {
            status: 403,
          })
        : new Response(JSON.stringify(body), { status: 200 }),
    )
  })
}

beforeEach(() => vi.stubGlobal('fetch', vi.fn()))
afterEach(() => vi.unstubAllGlobals())

test('regular users see a no-access message and no admin data is requested', async () => {
  serve({ '/api/v1/auth/user': user(false) })
  render(<App route={{ kind: 'admin', locale: 'en', page: 'overview' }} />)

  expect(
    await screen.findByText('This area is for administrators only.'),
  ).toBeDefined()
  const paths = vi.mocked(fetch).mock.calls.map(([u]) => String(u))
  expect(paths.some((p) => p.includes('/admin/'))).toBe(false)
})

test('admins see the overview numbers and an unread badge on Messages', async () => {
  serve({ '/api/v1/auth/user': user(true), '/api/v1/admin/stats': stats })
  render(<App route={{ kind: 'admin', locale: 'en', page: 'overview' }} />)

  expect(await screen.findByText('1,200')).toBeDefined()
  expect(screen.getByText('Unread messages')).toBeDefined()
  const messagesLink = screen.getByRole('link', { name: /Messages/ })
  expect(messagesLink.textContent).toContain('3')
  expect(
    screen.getByRole('link', { name: 'Overview' }).getAttribute('aria-current'),
  ).toBe('page')
})
