import { afterEach, beforeEach, expect, test, vi } from 'vitest'

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })

let fetchMock: ReturnType<typeof vi.fn>

beforeEach(() => {
  vi.resetModules() // fresh CSRF state per test
  fetchMock = vi.fn()
  vi.stubGlobal('fetch', fetchMock)
  document.cookie = 'XSRF-TOKEN=abc%3D%3D; path=/'
})
afterEach(() => vi.unstubAllGlobals())

test('writes fetch the CSRF cookie first and echo it as X-XSRF-TOKEN', async () => {
  const { api } = await import('./client.ts')
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 204 })) // csrf-cookie
    .mockResolvedValueOnce(json(200, { data: { id: 1 } }))

  await api('/auth/login', { method: 'POST', body: { email: 'a@b.co' } })

  expect(fetchMock.mock.calls[0]![0]).toBe('/api/sanctum/csrf-cookie')
  const [url, init] = fetchMock.mock.calls[1]!
  expect(url).toBe('/api/v1/auth/login')
  expect(init.headers['X-XSRF-TOKEN']).toBe('abc==')
  expect(init.headers['Content-Type']).toBe('application/json')
  expect(init.credentials).toBe('same-origin')
})

test('reads never trigger the CSRF request', async () => {
  const { api } = await import('./client.ts')
  fetchMock.mockResolvedValueOnce(json(200, { data: [] }))
  await api('/favorites')
  expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('API errors become ApiError with code and field details', async () => {
  const { api, ApiError } = await import('./client.ts')
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(
      json(422, {
        error: {
          code: 'validation_failed',
          message: 'Some fields are invalid.',
          details: { email: ['The email has already been taken.'] },
        },
      }),
    )

  const error = await api('/auth/register', { method: 'POST', body: {} }).catch(
    (e: unknown) => e,
  )
  expect(error).toBeInstanceOf(ApiError)
  expect(error).toMatchObject({
    status: 422,
    code: 'validation_failed',
    details: { email: ['The email has already been taken.'] },
  })
})

test('an expired CSRF token (419) is refreshed and the request replayed once', async () => {
  const { api } = await import('./client.ts')
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(
      json(419, { error: { code: 'csrf_token_mismatch' } }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 204 }))
    .mockResolvedValueOnce(new Response(null, { status: 204 }))

  await api('/favorites/qr-code-generator', { method: 'PUT' })
  expect(fetchMock).toHaveBeenCalledTimes(4)
})

test('network failure is reported as network_error, not thrown raw', async () => {
  const { api } = await import('./client.ts')
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
  await expect(api('/auth/user')).rejects.toMatchObject({
    code: 'network_error',
  })
})
