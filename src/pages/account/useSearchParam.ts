import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/** Reads ?name= after hydration (null during prerender) without an effect + setState. */
export const useSearchParam = (name: string): string | null =>
  useSyncExternalStore(
    noop,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  )

/** false during prerender and hydration, true afterwards. */
export const useHydrated = (): boolean =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
