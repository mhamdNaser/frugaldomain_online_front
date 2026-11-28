import { useSyncExternalStore } from 'react'

export interface ResetLink {
  token: string
  email: string
}

let captured: ResetLink | null = null

/**
 * Called once in main.tsx before React starts. On the reset-password page it keeps the
 * token and email in memory and removes them from the address bar, so they never reach
 * analytics/tag managers, browser history sync or the Referer of later requests.
 */
export function captureResetLink(loc: Location, hist: History): void {
  if (!loc.pathname.endsWith('/account/reset-password')) return
  const params = new URLSearchParams(loc.search)
  captured = {
    token: params.get('token') ?? '',
    email: params.get('email') ?? '',
  }
  if (loc.search) hist.replaceState(hist.state, '', loc.pathname + loc.hash)
}

const noop = () => () => {}

/** null during prerender/hydration; afterwards the captured link (or null if none). */
export const useResetLink = (): ResetLink | null =>
  useSyncExternalStore(
    noop,
    () => captured,
    () => null,
  )
