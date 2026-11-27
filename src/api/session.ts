import { useSyncExternalStore } from 'react'

// A non-secret UI hint ("this browser has signed in"), NOT a credential: the real
// session is the HttpOnly cookie. It only avoids calling /auth/user on every public
// page view for anonymous visitors (shared-hosting load). Wrong hint → one 401 → cleared.
const KEY = 'fd:signed-in'
const listeners = new Set<() => void>()

function read(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setSignedInHint(value: boolean): void {
  try {
    if (value) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // storage blocked: the hint just stays false
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** Always false during prerender and hydration, so markup matches. */
export const useSignedInHint = () =>
  useSyncExternalStore(subscribe, read, () => false)
