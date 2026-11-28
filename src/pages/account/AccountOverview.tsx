import { useEffect } from 'react'
import { ApiError } from '../../api/client.ts'
import {
  useAuthMutation,
  useFavorites,
  useLogout,
  useMe,
  useToggleFavorite,
} from '../../api/queries.ts'
import { toolText } from '../../content/tools.ts'
import { t, type Locale } from '../../i18n.ts'
import { pathFor } from '../../routes.ts'
import { formError } from './errors.ts'
import { useSearchParam } from './useSearchParam.ts'

export function AccountOverview({ locale }: { locale: Locale }) {
  const me = useMe({ force: true })
  const favorites = useFavorites(me.isSuccess)
  const toggle = useToggleFavorite()
  const logout = useLogout()
  const resend = useAuthMutation<undefined>(
    '/auth/email/verification-notification',
    false,
  )
  const justVerified = useSearchParam('verified') === '1'
  const loginPath = pathFor({ kind: 'account', locale, page: 'login' })

  const unauthenticated =
    me.error instanceof ApiError && me.error.status === 401
  useEffect(() => {
    if (unauthenticated) window.location.replace(loginPath)
  }, [unauthenticated, loginPath])

  if (me.isPending || unauthenticated)
    return <output>{t(locale, 'loadingAccount')}</output>
  if (me.isError)
    return (
      <p className="error" role="alert">
        {formError(locale, me.error)}
      </p>
    )

  const user = me.data
  return (
    <>
      {justVerified && (
        <output className="notice">{t(locale, 'verifiedNotice')}</output>
      )}
      <p>{t(locale, 'signedInAs', { name: user.name, email: user.email })}</p>
      {user.is_admin && (
        <p>
          <a
            className="button"
            href={pathFor({ kind: 'admin', locale, page: 'overview' })}
          >
            {t(locale, 'adminTitle')}
          </a>
        </p>
      )}

      {!user.email_verified && (
        <div className="notice">
          <p>{t(locale, 'unverifiedNotice')}</p>
          {resend.isSuccess ? (
            <output>{t(locale, 'verificationSent')}</output>
          ) : (
            <button
              type="button"
              className="button secondary"
              disabled={resend.isPending}
              onClick={() => resend.mutate(undefined)}
            >
              {t(locale, 'resendVerification')}
            </button>
          )}
        </div>
      )}

      <section aria-labelledby="saved-tools">
        <h2 id="saved-tools">{t(locale, 'favoritesTitle')}</h2>
        {favorites.isPending && <output>{t(locale, 'loadingAccount')}</output>}
        {favorites.isError && (
          <p className="error">{formError(locale, favorites.error)}</p>
        )}
        {favorites.data?.length === 0 && <p>{t(locale, 'favoritesEmpty')}</p>}
        {favorites.data && favorites.data.length > 0 && (
          <ul className="favorite-list">
            {favorites.data.map((slug) => (
              <li key={slug}>
                <a href={pathFor({ kind: 'tool', locale, slug })}>
                  {toolText(locale, slug).name}
                </a>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => toggle.mutate({ slug, saved: false })}
                >
                  {t(locale, 'remove')}
                  <span className="visually-hidden">
                    {' '}
                    {toolText(locale, slug).name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p>
        <button
          type="button"
          className="button secondary"
          disabled={logout.isPending}
          onClick={() =>
            logout.mutate(undefined, {
              onSettled: () =>
                window.location.assign(pathFor({ kind: 'home', locale })),
            })
          }
        >
          {t(locale, 'logout')}
        </button>
      </p>
    </>
  )
}
