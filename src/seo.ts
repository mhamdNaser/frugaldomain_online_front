import { toolText } from './content/tools.ts'
import {
  defaultLocale,
  dirOf,
  locales,
  t,
  type Locale,
  type UiKey,
} from './i18n.ts'
import {
  pathFor,
  withLocale,
  type AccountPage,
  type AdminPage,
  type Route,
} from './routes.ts'
import { owner, siteUrl } from './site.ts'
import { pageContent } from './content/pages.ts'

export interface PageHead {
  lang: Locale
  dir: 'ltr' | 'rtl'
  title: string
  description: string
  canonical: string
  alternates: { hreflang: string; href: string }[]
  jsonLd: object[]
}

const ogLocale: Record<Locale, string> = { en: 'en_US', ar: 'ar_AR' }

export const adminTitleKey = {
  overview: 'adminOverview',
  users: 'adminUsers',
  messages: 'adminMessages',
  security: 'adminSecurity',
} as const satisfies Record<AdminPage, UiKey>

export const accountTitleKey = {
  overview: 'accountTitle',
  login: 'loginTitle',
  register: 'registerTitle',
  'forgot-password': 'forgotTitle',
  'reset-password': 'resetTitle',
} as const satisfies Record<AccountPage, UiKey>

export const absoluteUrl = (path: string) => `${siteUrl}${path}`

export function pageHead(route: Route): PageHead {
  const { locale } = route
  const canonical = absoluteUrl(pathFor(route))
  const alternates = [
    ...locales.map((l) => ({
      hreflang: l,
      href: absoluteUrl(pathFor(withLocale(route, l))),
    })),
    {
      hreflang: 'x-default',
      href: absoluteUrl(pathFor(withLocale(route, defaultLocale))),
    },
  ]
  const homeUrl = absoluteUrl(pathFor({ kind: 'home', locale }))

  if (route.kind === 'home') {
    return {
      lang: locale,
      dir: dirOf(locale),
      title: `${t(locale, 'homeTitle')} | ${t(locale, 'siteName')}`,
      description: t(locale, 'homeDescription'),
      canonical,
      alternates,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: t(locale, 'siteName'),
          url: homeUrl,
          inLanguage: locale,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: t(locale, 'siteName'),
          url: absoluteUrl('/'),
        },
      ],
    }
  }

  if (route.kind === 'page') {
    const content = pageContent[locale][route.page]
    const breadcrumbs = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t(locale, 'home'),
          item: homeUrl,
        },
        { '@type': 'ListItem', position: 2, name: content.h1, item: canonical },
      ],
    }
    const about = {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      url: canonical,
      inLanguage: locale,
      mainEntity: {
        '@type': 'Person',
        name: owner.name,
        jobTitle: 'Full-Stack Developer',
        sameAs: [owner.github, owner.linkedin],
      },
    }
    return {
      lang: locale,
      dir: dirOf(locale),
      title: content.title,
      description: content.description,
      canonical,
      alternates,
      jsonLd: route.page === 'about' ? [breadcrumbs, about] : [breadcrumbs],
    }
  }

  if (route.kind === 'admin') {
    // Private page: prerendered with noindex, no structured data.
    return {
      lang: locale,
      dir: dirOf(locale),
      title: `${t(locale, adminTitleKey[route.page])} | ${t(locale, 'adminTitle')}`,
      description: t(locale, 'accountDescription'),
      canonical,
      alternates,
      jsonLd: [],
    }
  }

  if (route.kind === 'account') {
    // Private page: prerendered with noindex (see prerender.mjs), no structured data.
    const title = t(locale, accountTitleKey[route.page])
    return {
      lang: locale,
      dir: dirOf(locale),
      title: `${title} | ${t(locale, 'siteName')}`,
      description: t(locale, 'accountDescription'),
      canonical,
      alternates,
      jsonLd: [],
    }
  }

  const content = toolText(locale, route.slug)
  return {
    lang: locale,
    dir: dirOf(locale),
    title: content.title,
    description: content.description,
    canonical,
    alternates,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: t(locale, 'home'),
            item: homeUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: content.name,
            item: canonical,
          },
        ],
      },
    ],
  }
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

/** JSON inside <script> must not be able to close the tag. */
export const serializeJsonLd = (data: object) =>
  JSON.stringify(data).replace(/</g, '\\u003c')

export function renderHeadTags(
  head: PageHead,
  robots = 'index, follow',
): string {
  const e = escapeHtml
  return [
    `<title>${e(head.title)}</title>`,
    `<meta name="description" content="${e(head.description)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${e(head.canonical)}" />`,
    ...head.alternates.map(
      (a) =>
        `<link rel="alternate" hreflang="${a.hreflang}" href="${e(a.href)}" />`,
    ),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${e(t(head.lang, 'siteName'))}" />`,
    `<meta property="og:title" content="${e(head.title)}" />`,
    `<meta property="og:description" content="${e(head.description)}" />`,
    `<meta property="og:url" content="${e(head.canonical)}" />`,
    `<meta property="og:locale" content="${ogLocale[head.lang]}" />`,
    `<meta property="og:image" content="${e(absoluteUrl('/og-image.png'))}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${e(t(head.lang, 'siteName'))}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...head.jsonLd.map(
      (d) =>
        `<script type="application/ld+json">${serializeJsonLd(d)}</script>`,
    ),
  ].join('\n    ')
}
