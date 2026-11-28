import { isToolSlug, toolSlugs, type ToolSlug } from './content/tools.ts'
import { isLocale, locales, type Locale } from './i18n.ts'

export const accountPages = [
  'overview',
  'login',
  'register',
  'forgot-password',
  'reset-password',
] as const
export type AccountPage = (typeof accountPages)[number]

/** Site pages (indexable): /{locale}/{page} */
export const sitePages = [
  'about',
  'faq',
  'contact',
  'privacy',
  'terms',
] as const
export type SitePage = (typeof sitePages)[number]
const isSitePage = (value: string): value is SitePage =>
  (sitePages as readonly string[]).includes(value)

export const adminPages = ['overview', 'users', 'messages', 'security'] as const
export type AdminPage = (typeof adminPages)[number]
const isAdminPage = (value: string): value is AdminPage =>
  (adminPages as readonly string[]).includes(value) && value !== 'overview'

export type Route =
  | { kind: 'home'; locale: Locale }
  | { kind: 'tool'; locale: Locale; slug: ToolSlug }
  | { kind: 'page'; locale: Locale; page: SitePage }
  | { kind: 'account'; locale: Locale; page: AccountPage }
  | { kind: 'admin'; locale: Locale; page: AdminPage }

export function pathFor(route: Route): string {
  switch (route.kind) {
    case 'home':
      return `/${route.locale}/`
    case 'tool':
      return `/${route.locale}/tools/${route.slug}`
    case 'page':
      return `/${route.locale}/${route.page}`
    case 'account':
      return route.page === 'overview'
        ? `/${route.locale}/account/`
        : `/${route.locale}/account/${route.page}`
    case 'admin':
      return route.page === 'overview'
        ? `/${route.locale}/admin/`
        : `/${route.locale}/admin/${route.page}`
  }
}

export function withLocale(route: Route, locale: Locale): Route {
  return { ...route, locale }
}

/** Indexable pages: prerendered, in the sitemap. */
export function publicRoutes(): Route[] {
  return locales.flatMap((locale): Route[] => [
    { kind: 'home', locale },
    ...toolSlugs.map((slug): Route => ({ kind: 'tool', locale, slug })),
    ...sitePages.map((page): Route => ({ kind: 'page', locale, page })),
  ])
}

/** Private app pages: prerendered as noindex shells, never in the sitemap. */
export function appRoutes(): Route[] {
  return locales.flatMap((locale) => [
    ...accountPages.map((page): Route => ({ kind: 'account', locale, page })),
    ...adminPages.map((page): Route => ({ kind: 'admin', locale, page })),
  ])
}

export const isIndexable = (route: Route) =>
  route.kind !== 'account' && route.kind !== 'admin'

const isAccountPage = (value: string): value is AccountPage =>
  (accountPages as readonly string[]).includes(value) && value !== 'overview'

/** Exact match only — anything else is a 404. */
export function resolveRoute(pathname: string): Route | null {
  const parts = pathname.split('/').filter(Boolean)
  const [locale, section, slug, ...rest] = parts
  const trailingSlash = pathname.endsWith('/')
  if (!locale || !isLocale(locale) || rest.length > 0) return null
  if (section === undefined) return { kind: 'home', locale }
  if (isSitePage(section) && slug === undefined && !trailingSlash)
    return { kind: 'page', locale, page: section }
  if (section === 'tools' && slug && isToolSlug(slug) && !trailingSlash)
    return { kind: 'tool', locale, slug }
  if (section === 'account') {
    if (slug === undefined) return { kind: 'account', locale, page: 'overview' }
    if (isAccountPage(slug) && !trailingSlash)
      return { kind: 'account', locale, page: slug }
  }
  if (section === 'admin') {
    if (slug === undefined) return { kind: 'admin', locale, page: 'overview' }
    if (isAdminPage(slug) && !trailingSlash)
      return { kind: 'admin', locale, page: slug }
  }
  return null
}
