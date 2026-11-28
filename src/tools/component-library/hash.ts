import { useSyncExternalStore } from 'react'

/**
 * `#c=<slug>` deep links, shared by the component library and the playground.
 * Kept free of the catalogue so the playground chunk does not ship it.
 */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const isSlug = (value: string) => value.length <= 80 && SLUG.test(value)

/** The component slug in a location hash, or null if absent or malformed. */
export function slugFromHash(hash: string): string | null {
  const match = /(?:^#|&)c=([^&]*)/.exec(hash)
  if (!match) return null
  let value: string
  try {
    value = decodeURIComponent(match[1]!)
  } catch {
    return null
  }
  return isSlug(value) ? value : null
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('hashchange', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('hashchange', listener)
  }
}

/** The slug in `#c=`, read only after hydration (null during prerender). */
export const useHashSlug = (): string | null =>
  useSyncExternalStore(
    subscribe,
    () => slugFromHash(window.location.hash),
    () => null,
  )

/** Writes (or clears) `#c=<slug>` without adding a history entry. */
export function setHashSlug(slug: string | null) {
  const { pathname, search } = window.location
  history.replaceState(
    history.state,
    '',
    slug ? `${pathname}${search}#c=${slug}` : `${pathname}${search}`,
  )
  for (const listener of listeners) listener()
}
