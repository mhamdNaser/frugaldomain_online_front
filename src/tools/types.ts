import type { Locale } from '../i18n.ts'

export type ToolCategory = 'everyday' | 'ai' | 'data' | 'frontend' | 'convert'

/** Small, always-loaded facts about a tool (main bundle: home, head, links). */
export interface ToolText {
  /** Short name used in links and breadcrumbs. */
  name: string
  /** <title>, ≤ 60 characters, unique. */
  title: string
  /** Meta description, 50–160 characters, unique. */
  description: string
  h1: string
  /** One or two sentences under the h1, > 80 characters. */
  intro: string
}

export interface ToolMeta {
  category: ToolCategory
  /** 24×24 outline icon path (stroke, no fill). Decorative. */
  icon: string
  text: Record<Locale, ToolText>
}

/** Long-form page copy; ships in the tool's own lazy chunk. */
export interface ToolDetailsText {
  steps: string[]
  limits: string[]
  examples: string[]
  faq: { q: string; a: string }[]
}

export type ToolDetails = Record<Locale, ToolDetailsText>
