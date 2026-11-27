import { useFavorites, useToggleFavorite } from '../api/queries.ts'
import { useSignedInHint } from '../api/session.ts'
import type { ToolSlug } from '../content/tools.ts'
import { t, type Locale } from '../i18n.ts'
import { pathFor } from '../routes.ts'

export function FavoriteButton({
  locale,
  slug,
}: {
  locale: Locale
  slug: ToolSlug
}) {
  const signedIn = useSignedInHint()
  const favorites = useFavorites(signedIn)
  const toggle = useToggleFavorite()

  if (!signedIn)
    return (
      <a
        className="favorite-link"
        href={pathFor({ kind: 'account', locale, page: 'login' })}
      >
        {t(locale, 'signInToSave')}
      </a>
    )

  const saved = favorites.data?.includes(slug) ?? false
  return (
    <button
      type="button"
      className="button secondary"
      aria-pressed={saved}
      disabled={favorites.isPending}
      onClick={() => toggle.mutate({ slug, saved: !saved })}
    >
      {saved
        ? `★ ${t(locale, 'savedFavorite')}`
        : `☆ ${t(locale, 'saveFavorite')}`}
    </button>
  )
}
