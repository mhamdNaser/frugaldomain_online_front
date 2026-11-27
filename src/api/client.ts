// Same-origin API client. Auth is the Laravel session cookie (HttpOnly) — no tokens in JS.

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: Record<string, string[]>

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, string[]> = {},
  ) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

const API = '/api/v1'
let csrfReady: Promise<void> | null = null

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`))
  return match ? decodeURIComponent(match[1]!) : null
}

/** Laravel sets XSRF-TOKEN; we echo it in a header on every write (double-submit CSRF). */
function ensureCsrf(force = false): Promise<void> {
  if (force || !csrfReady) {
    csrfReady = fetch('/api/sanctum/csrf-cookie', {
      credentials: 'same-origin',
    }).then((r) => {
      if (!r.ok)
        throw new ApiError(r.status, 'csrf_unavailable', 'Network error')
    })
    csrfReady.catch(() => (csrfReady = null))
  }
  return csrfReady
}

export async function api<T>(
  path: string,
  { method = 'GET', body }: { method?: string; body?: unknown } = {},
  retried = false,
): Promise<T> {
  const write = method !== 'GET'
  if (write) await ensureCsrf()

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const xsrf = write ? readCookie('XSRF-TOKEN') : null
  if (xsrf) headers['X-XSRF-TOKEN'] = xsrf

  let response: Response
  try {
    response = await fetch(`${API}${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'network_error', 'Network error')
  }

  // Expired CSRF token: refresh once and replay.
  if (response.status === 419 && !retried) {
    await ensureCsrf(true)
    return api<T>(path, { method, body }, true)
  }
  if (response.status === 204) return undefined as T

  const data: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const error = (data as { error?: Partial<ApiError> } | null)?.error
    throw new ApiError(
      response.status,
      error?.code ?? 'server_error',
      error?.message ?? 'Request failed',
      (error?.details as Record<string, string[]>) ?? {},
    )
  }
  return data as T
}
