import { expect, test, vi } from 'vitest'
import { captureResetLink } from './resetLink.ts'

const loc = (pathname: string, search: string) =>
  ({ pathname, search, hash: '' }) as Location

test('reset token and email are removed from the address bar', () => {
  const hist = { state: null, replaceState: vi.fn() } as unknown as History
  captureResetLink(
    loc('/ar/account/reset-password', '?token=secret&email=a%40b.co'),
    hist,
  )
  expect(hist.replaceState).toHaveBeenCalledWith(
    null,
    '',
    '/ar/account/reset-password',
  )
})

test('other pages keep their URL untouched', () => {
  const hist = { state: null, replaceState: vi.fn() } as unknown as History
  captureResetLink(loc('/en/account/', '?verified=1'), hist)
  expect(hist.replaceState).not.toHaveBeenCalled()
})
