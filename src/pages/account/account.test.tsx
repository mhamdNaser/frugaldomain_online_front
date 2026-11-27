import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../../App.tsx'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status })

/** Answers by URL (the CSRF cookie request may or may not happen, it is cached per page). */
function serve(api: Response) {
  vi.mocked(fetch).mockImplementation((input) =>
    Promise.resolve(
      String(input).includes('csrf-cookie')
        ? new Response(null, { status: 204 })
        : api,
    ),
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => vi.unstubAllGlobals())

test('login shows the generic credentials error from the API', async () => {
  serve(json(401, { error: { code: 'invalid_credentials', message: 'x' } }))
  render(<App route={{ kind: 'account', locale: 'en', page: 'login' }} />)

  fireEvent.change(await screen.findByLabelText('Email'), {
    target: { value: 'a@b.co' },
  })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'nope' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

  expect((await screen.findByRole('alert')).textContent).toBe(
    'Email or password is incorrect.',
  )
})

test('Arabic register form shows localized field errors next to the field', async () => {
  serve(
    json(422, {
      error: {
        code: 'validation_failed',
        message: 'x',
        details: { email: ['The email has already been taken.'] },
      },
    }),
  )
  render(<App route={{ kind: 'account', locale: 'ar', page: 'register' }} />)

  fireEvent.click(await screen.findByRole('button', { name: 'إنشاء الحساب' }))

  const email = screen.getByLabelText('البريد الإلكتروني')
  expect(await screen.findByText('تحقّق من هذا الحقل.')).toBeDefined()
  expect(email.getAttribute('aria-invalid')).toBe('true')
})

test('signed-out visitors see a sign-in link instead of the favorite button', () => {
  render(
    <App route={{ kind: 'tool', locale: 'en', slug: 'image-compressor' }} />,
  )
  expect(
    screen
      .getByRole('link', { name: 'Sign in to save this tool' })
      .getAttribute('href'),
  ).toBe('/en/account/login')
  expect(fetch).not.toHaveBeenCalled() // no API traffic for anonymous visitors
})
