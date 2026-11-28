import { useEffect, useState } from 'react'
import {
  auditActions,
  useAdminAudit,
  useAdminMessages,
  useAdminStats,
  useAdminUsers,
  useDeleteMessage,
  useDeleteUser,
  useSetMessageRead,
} from '../../api/admin.ts'
import { ApiError } from '../../api/client.ts'
import { useMe } from '../../api/queries.ts'
import { t, type Locale, type UiKey } from '../../i18n.ts'
import { pathFor, type AdminPage as Page } from '../../routes.ts'
import { adminTitleKey } from '../../seo.ts'
import { formError } from '../account/errors.ts'

const navOrder: Page[] = ['overview', 'users', 'messages', 'security']

function useDate(locale: Locale) {
  const format = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
  return (iso: string | null) => (iso ? format.format(new Date(iso)) : '—')
}

/** Guards every admin page: login required, admin role required (the API enforces it too). */
export function AdminPage({ locale, page }: { locale: Locale; page: Page }) {
  const me = useMe({ force: true })
  const stats = useAdminStats(me.data?.is_admin === true)
  const unauthenticated =
    me.error instanceof ApiError && me.error.status === 401
  const loginPath = pathFor({ kind: 'account', locale, page: 'login' })

  useEffect(() => {
    if (unauthenticated) window.location.replace(loginPath)
  }, [unauthenticated, loginPath])

  if (me.isPending || unauthenticated)
    return <output>{t(locale, 'loadingAccount')}</output>
  if (me.isError) return <p className="error">{formError(locale, me.error)}</p>
  if (!me.data.is_admin)
    return (
      <div className="account">
        <h1>{t(locale, 'adminTitle')}</h1>
        <p className="notice">{t(locale, 'adminNoAccess')}</p>
      </div>
    )

  const unread = stats.data?.messages_unread ?? 0
  return (
    <div className="admin">
      <nav className="admin-nav" aria-label={t(locale, 'adminTitle')}>
        {navOrder.map((p) => (
          <a
            key={p}
            href={pathFor({ kind: 'admin', locale, page: p })}
            aria-current={p === page ? 'page' : undefined}
          >
            {t(locale, adminTitleKey[p])}
            {p === 'messages' && unread > 0 && (
              <span className="tag tag-accent">{unread}</span>
            )}
          </a>
        ))}
      </nav>
      <div>
        <h1>{t(locale, adminTitleKey[page])}</h1>
        {page === 'overview' && <Overview locale={locale} />}
        {page === 'users' && <Users locale={locale} />}
        {page === 'messages' && <Messages locale={locale} />}
        {page === 'security' && <Security locale={locale} />}
      </div>
    </div>
  )
}

function Overview({ locale }: { locale: Locale }) {
  const stats = useAdminStats()
  if (stats.isPending) return <output>{t(locale, 'loadingAccount')}</output>
  if (stats.isError)
    return <p className="error">{formError(locale, stats.error)}</p>
  const s = stats.data
  const cards: [UiKey, number, boolean][] = [
    ['statUsers', s.users_total, false],
    ['statNew7d', s.users_new_7d, false],
    ['statVerified', s.users_verified, false],
    ['statUnread', s.messages_unread, s.messages_unread > 0],
    ['statFailed', s.failed_logins_24h, s.failed_logins_24h > 0],
  ]
  return (
    <div className="stat-grid">
      {cards.map(([label, value, alert]) => (
        <div key={label} className={alert ? 'stat stat-alert' : 'stat'}>
          <span>{t(locale, label)}</span>
          <strong>{new Intl.NumberFormat(locale).format(value)}</strong>
        </div>
      ))}
    </div>
  )
}

function LoadMore({
  locale,
  query,
}: {
  locale: Locale
  query: {
    hasNextPage: boolean
    isFetchingNextPage: boolean
    fetchNextPage: () => unknown
  }
}) {
  if (!query.hasNextPage) return null
  return (
    <p>
      <button
        type="button"
        className="button secondary"
        disabled={query.isFetchingNextPage}
        onClick={() => void query.fetchNextPage()}
      >
        {query.isFetchingNextPage
          ? t(locale, 'working')
          : t(locale, 'loadMore')}
      </button>
    </p>
  )
}

function Users({ locale }: { locale: Locale }) {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  const users = useAdminUsers(search)
  const remove = useDeleteUser()
  const date = useDate(locale)

  // Debounce typing so the server gets one query per pause, not per keystroke.
  useEffect(() => {
    const id = setTimeout(() => setSearch(input.trim()), 300)
    return () => clearTimeout(id)
  }, [input])

  const rows = users.data?.pages.flatMap((p) => p.data) ?? []
  return (
    <>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="user-search">{t(locale, 'searchUsers')}</label>
          <input
            id="user-search"
            type="search"
            value={input}
            maxLength={100}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>
      </div>
      {remove.isError && (
        <p className="error" role="alert">
          {formError(locale, remove.error)}
        </p>
      )}
      {users.isPending ? (
        <output>{t(locale, 'loadingAccount')}</output>
      ) : users.isError ? (
        <p className="error">{formError(locale, users.error)}</p>
      ) : rows.length === 0 ? (
        <p>{t(locale, 'noUsers')}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t(locale, 'colName')}</th>
                <th scope="col">{t(locale, 'colEmail')}</th>
                <th scope="col">{t(locale, 'colRole')}</th>
                <th scope="col">{t(locale, 'colVerified')}</th>
                <th scope="col">{t(locale, 'colJoined')}</th>
                <th scope="col">
                  <span className="visually-hidden">
                    {t(locale, 'deleteUser')}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td dir="auto">{u.name}</td>
                  <td dir="ltr">{u.email}</td>
                  <td>
                    <span
                      className={u.role === 'admin' ? 'tag tag-accent' : 'tag'}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td>{t(locale, u.email_verified ? 'yes' : 'no')}</td>
                  <td className="num">{date(u.created_at)}</td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        className="button danger"
                        disabled={remove.isPending}
                        onClick={() => {
                          if (
                            window.confirm(
                              t(locale, 'confirmDeleteUser', {
                                email: u.email,
                              }),
                            )
                          )
                            remove.mutate(u.id)
                        }}
                      >
                        {t(locale, 'deleteUser')}
                        <span className="visually-hidden"> {u.email}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <LoadMore locale={locale} query={users} />
    </>
  )
}

function Messages({ locale }: { locale: Locale }) {
  const [unreadOnly, setUnreadOnly] = useState(false)
  const messages = useAdminMessages(unreadOnly)
  const setRead = useSetMessageRead()
  const remove = useDeleteMessage()
  const date = useDate(locale)
  const rows = messages.data?.pages.flatMap((p) => p.data) ?? []

  return (
    <>
      <div className="toolbar">
        <label>
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => setUnreadOnly(e.target.checked)}
          />{' '}
          {t(locale, 'unreadOnly')}
        </label>
      </div>
      {messages.isPending ? (
        <output>{t(locale, 'loadingAccount')}</output>
      ) : messages.isError ? (
        <p className="error">{formError(locale, messages.error)}</p>
      ) : rows.length === 0 ? (
        <p>{t(locale, 'noMessages')}</p>
      ) : (
        <div className="stack">
          {rows.map((m) => (
            <article
              key={m.id}
              className={m.read ? 'message' : 'message unread'}
            >
              <header>
                <div>
                  <h2 className="h3" dir="auto">
                    {m.subject}
                  </h2>
                  <span className="hint">
                    <span dir="auto">{m.name}</span> ·{' '}
                    <span dir="ltr">{m.email}</span> · {date(m.created_at)}
                  </span>
                </div>
                {!m.read && <span className="tag tag-accent">●</span>}
              </header>
              <p dir="auto">{m.message}</p>
              <div className="actions">
                <a
                  className="button secondary"
                  href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                >
                  {t(locale, 'replyByEmail')}
                </a>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setRead.mutate({ id: m.id, read: !m.read })}
                >
                  {t(locale, m.read ? 'markUnread' : 'markRead')}
                </button>
                <button
                  type="button"
                  className="button danger"
                  onClick={() => {
                    if (window.confirm(t(locale, 'confirmDeleteMessage')))
                      remove.mutate(m.id)
                  }}
                >
                  {t(locale, 'deleteMessage')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      <LoadMore locale={locale} query={messages} />
    </>
  )
}

function Security({ locale }: { locale: Locale }) {
  const [action, setAction] = useState('')
  const audit = useAdminAudit(action)
  const date = useDate(locale)
  const rows = audit.data?.pages.flatMap((p) => p.data) ?? []
  const label = (a: string) =>
    (auditActions as readonly string[]).includes(a)
      ? t(locale, `event_${a}` as UiKey)
      : a

  return (
    <>
      <div className="toolbar">
        <div className="field">
          <label htmlFor="event-filter">{t(locale, 'eventFilter')}</label>
          <select
            id="event-filter"
            value={action}
            onChange={(e) => setAction(e.target.value)}
          >
            <option value="">{t(locale, 'allEvents')}</option>
            {auditActions.map((a) => (
              <option key={a} value={a}>
                {label(a)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {audit.isPending ? (
        <output>{t(locale, 'loadingAccount')}</output>
      ) : audit.isError ? (
        <p className="error">{formError(locale, audit.error)}</p>
      ) : rows.length === 0 ? (
        <p>{t(locale, 'noEvents')}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">{t(locale, 'colAction')}</th>
                <th scope="col">{t(locale, 'colUser')}</th>
                <th scope="col">{t(locale, 'colTime')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((e) => (
                <tr key={e.id}>
                  <td>
                    <span
                      className={
                        e.action === 'login_failed' ? 'tag tag-danger' : 'tag'
                      }
                    >
                      {label(e.action)}
                    </span>
                  </td>
                  <td dir="ltr">{e.user_email ?? t(locale, 'unknownUser')}</td>
                  <td className="num">{date(e.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <LoadMore locale={locale} query={audit} />
    </>
  )
}
