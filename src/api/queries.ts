import {
  isServer,
  QueryClient,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import type { ToolSlug } from '../content/tools.ts'
import type { Locale } from '../i18n.ts'
import { api, ApiError } from './client.ts'
import { setSignedInHint, useSignedInHint } from './session.ts'

export interface User {
  id: number
  name: string
  email: string
  email_verified: boolean
  locale: Locale
  is_admin: boolean
}
interface Page<T> {
  data: T[]
  meta: { per_page: number; next_page: number | null }
}

// No GC timers during build-time prerender: they would keep Node alive after rendering.
const gc = (ms: number) => (isServer ? Infinity : ms)

export const queryKeys = {
  me: ['me'] as const,
  favorites: ['favorites'] as const,
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // No retry storms: never retry client errors, at most 2 tries with capped backoff otherwise.
        retry: (count, error) =>
          !(
            error instanceof ApiError &&
            error.status >= 400 &&
            error.status < 500
          ) && count < 2,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
        refetchOnWindowFocus: false,
      },
      mutations: { retry: 0 }, // writes are never replayed automatically
    },
  })
}

function onUnauthenticated(error: unknown) {
  if (error instanceof ApiError && error.status === 401) setSignedInHint(false)
}

export function useMe({ force = false }: { force?: boolean } = {}) {
  const hint = useSignedInHint()
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () =>
      api<{ data: User }>('/auth/user')
        .then((r) => r.data)
        .catch((e: unknown) => {
          onUnauthenticated(e)
          throw e
        }),
    enabled: force || hint,
    staleTime: 30_000,
    gcTime: gc(5 * 60_000),
    refetchOnWindowFocus: true,
  })
}

export function useFavorites(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.favorites,
    queryFn: () => api<Page<ToolSlug>>('/favorites').then((r) => r.data),
    enabled,
    staleTime: 5 * 60_000,
    gcTime: gc(30 * 60_000),
    refetchOnWindowFocus: true,
  })
}

/** Optimistic toggle with rollback; refetches only the favorites list afterwards. */
export function useToggleFavorite() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ slug, saved }: { slug: ToolSlug; saved: boolean }) =>
      api<void>(`/favorites/${slug}`, { method: saved ? 'PUT' : 'DELETE' }),
    onMutate: async ({ slug, saved }) => {
      await client.cancelQueries({ queryKey: queryKeys.favorites })
      const previous = client.getQueryData<ToolSlug[]>(queryKeys.favorites)
      client.setQueryData<ToolSlug[]>(queryKeys.favorites, (list = []) =>
        saved
          ? [slug, ...list.filter((s) => s !== slug)]
          : list.filter((s) => s !== slug),
      )
      return { previous }
    },
    onError: (error, _vars, context) => {
      client.setQueryData(queryKeys.favorites, context?.previous)
      onUnauthenticated(error)
    },
    onSettled: () =>
      client.invalidateQueries({ queryKey: queryKeys.favorites }),
  })
}

export function useAuthMutation<TBody>(path: string, signsIn: boolean) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: TBody) =>
      api<{ data?: User; message?: string }>(path, { method: 'POST', body }),
    onSuccess: (result) => {
      if (signsIn && result.data) {
        setSignedInHint(true)
        client.setQueryData(queryKeys.me, result.data)
      }
    },
  })
}

export function useLogout() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: () => api<void>('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      setSignedInHint(false)
      client.clear() // drop every cached private response
    },
  })
}
