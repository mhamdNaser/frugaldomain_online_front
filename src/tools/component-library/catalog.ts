import type { Locale } from '../../i18n.ts'
import data from './catalog.json'

/**
 * The component catalogue, exported once from the old Laravel seeders
 * (ComponentKit + the four Library classes). The templates themselves are
 * static files in public/components/<slug>/template.html; this list only
 * carries what the gallery needs to search and label them.
 */
export const CATEGORIES = [
  'tables',
  'forms',
  'dashboards',
  'ui-elements',
] as const
export type Category = (typeof CATEGORIES)[number]

export interface CatalogEntry {
  slug: string
  category: Category
  name: Record<Locale, string>
  summary: Record<Locale, string>
  tags?: string[]
  /** Extra categories the component is also listed under. */
  alsoIn?: Category[]
  /** Set when the template pins one theme and ignores the colour scheme. */
  theme?: 'light' | 'dark'
  /** Suggested preview height in CSS pixels. */
  height: number
  bytes: number
}

export const catalog = data as CatalogEntry[]

/** Cards rendered at first and added by each "Show more". */
export const PAGE_SIZE = 24

export type Dir = 'ltr' | 'rtl'

export const templateUrl = (slug: string) => `/components/${slug}/template.html`

/** iframe src for a template, using the `?dir=` switch every template reads. */
export const previewSrc = (slug: string, dir: Dir) =>
  templateUrl(slug) + (dir === 'rtl' ? '?dir=rtl' : '')

export const inCategory = (entry: CatalogEntry, category: Category | 'all') =>
  category === 'all' ||
  entry.category === category ||
  (entry.alsoIn?.includes(category) ?? false)

/** Lower-case, strip Latin accents and Arabic diacritics/tatweel for matching. */
export const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ًͯ-ٰٟـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')

const haystacks = new WeakMap<CatalogEntry, string>()
function haystack(entry: CatalogEntry): string {
  let text = haystacks.get(entry)
  if (text === undefined) {
    text = normalize(
      [
        entry.slug.replace(/-/g, ' '),
        entry.name.en,
        entry.name.ar,
        entry.summary.en,
        entry.summary.ar,
        ...(entry.tags ?? []),
      ].join(' '),
    )
    haystacks.set(entry, text)
  }
  return text
}

export type Sort = 'catalogue' | 'name'

/** Every word of the query must appear (in either language, tags or slug). */
export function filterCatalog(
  entries: readonly CatalogEntry[],
  query: string,
  category: Category | 'all',
  sort: Sort,
  locale: Locale,
): CatalogEntry[] {
  const words = normalize(query.slice(0, 200)).split(/\s+/).filter(Boolean)
  const out = entries.filter(
    (e) =>
      inCategory(e, category) &&
      words.every((word) => haystack(e).includes(word)),
  )
  if (sort === 'name')
    out.sort((a, b) => a.name[locale].localeCompare(b.name[locale], locale))
  return out
}

export const countIn = (category: Category | 'all') =>
  catalog.filter((e) => inCategory(e, category)).length
