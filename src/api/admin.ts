import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { api } from './client.ts'

// Admin data is private and changes often: short staleTime, never cached by HTTP (API sends no-store).
interface Page<T> {
  data: T[]
  meta: { per_page: number; next_page: number | null }
}
export interface Stats {
  users_total: number
  users_new_7d: number
  users_verified: number
  messages_unread: number
  failed_logins_24h: number
}
export interface AdminUser {
  id: number
  name: string
  email: string
  role: string
  email_verified: boolean
  created_at: string | null
}
export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  locale: string
  read: boolean
  created_at: string | null
}
export interface AuditEvent {
  id: number
  action: string
  user_email: string | null
  created_at: string | null
}

export const auditActions = [
  'login',
  'login_failed',
  'logout',
  'register',
  'password_reset',
  'admin_deleted_user',
] as const

const keys = {
  stats: ['admin', 'stats'] as const,
  users: (search: string) => ['admin', 'users', search] as const,
  messages: (unread: boolean) => ['admin', 'messages', unread] as const,
  audit: (action: string) => ['admin', 'audit', action] as const,
}

function paged<T>(path: string, params: Record<string, string>) {
  return ({ pageParam }: { pageParam: number }) => {
    const query = new URLSearchParams({ ...params, page: String(pageParam) })
    return api<Page<T>>(`${path}?${query}`)
  }
}
const nextPage = <T>(last: Page<T>) => last.meta.next_page ?? undefined

export function useAdminStats(enabled = true) {
  return useQuery({
    enabled,
    queryKey: keys.stats,
    queryFn: () => api<{ data: Stats }>('/admin/stats').then((r) => r.data),
    staleTime: 30_000,
  })
}

export function useAdminUsers(search: string) {
  return useInfiniteQuery({
    queryKey: keys.users(search),
    queryFn: paged<AdminUser>('/admin/users', search ? { search } : {}),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: 30_000,
  })
}

export function useAdminMessages(unread: boolean) {
  return useInfiniteQuery({
    queryKey: keys.messages(unread),
    queryFn: paged<ContactMessage>(
      '/admin/messages',
      unread ? { unread: '1' } : {},
    ),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: 15_000,
  })
}

export function useAdminAudit(action: string) {
  return useInfiniteQuery({
    queryKey: keys.audit(action),
    queryFn: paged<AuditEvent>('/admin/audit', action ? { action } : {}),
    initialPageParam: 1,
    getNextPageParam: nextPage,
    staleTime: 15_000,
  })
}

/** After any admin write, refresh only admin data (lists + overview numbers). */
function useAdminMutation<TVars>(fn: (vars: TVars) => Promise<unknown>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSettled: () => client.invalidateQueries({ queryKey: ['admin'] }),
  })
}

export const useDeleteUser = () =>
  useAdminMutation((id: number) =>
    api(`/admin/users/${id}`, { method: 'DELETE' }),
  )

export const useSetMessageRead = () =>
  useAdminMutation(({ id, read }: { id: number; read: boolean }) =>
    api(`/admin/messages/${id}`, { method: 'PATCH', body: { read } }),
  )

export const useDeleteMessage = () =>
  useAdminMutation((id: number) =>
    api(`/admin/messages/${id}`, { method: 'DELETE' }),
  )
