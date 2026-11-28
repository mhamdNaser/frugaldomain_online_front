import type { Locale } from '../i18n.ts'
import type { ToolCategory, ToolMeta, ToolText } from '../tools/types.ts'
import { meta as agentsMd } from '../tools/agents-md/meta.ts'
import { meta as arabicText } from '../tools/arabic-text/meta.ts'
import { meta as codeImage } from '../tools/code-image/meta.ts'
import { meta as componentLibrary } from '../tools/component-library/meta.ts'
import { meta as componentPlayground } from '../tools/component-playground/meta.ts'
import { meta as cronBuilder } from '../tools/cron-builder/meta.ts'
import { meta as faviconGenerator } from '../tools/favicon-generator/meta.ts'
import { meta as imageCompressor } from '../tools/image-compressor/meta.ts'
import { meta as jpgToPng } from '../tools/jpg-to-png/meta.ts'
import { meta as jsonToolkit } from '../tools/json-toolkit/meta.ts'
import { meta as jsonlValidator } from '../tools/jsonl-validator/meta.ts'
import { meta as jwtDecoder } from '../tools/jwt-decoder/meta.ts'
import { meta as mockData } from '../tools/mock-data/meta.ts'
import { meta as ogImage } from '../tools/og-image/meta.ts'
import { meta as pngToWebp } from '../tools/png-to-webp/meta.ts'
import { meta as promptLibrary } from '../tools/prompt-library/meta.ts'
import { meta as qrCodeGenerator } from '../tools/qr-code-generator/meta.ts'
import { meta as spinWheel } from '../tools/spin-wheel/meta.ts'
import { meta as svgToolkit } from '../tools/svg-toolkit/meta.ts'
import { meta as textDiff } from '../tools/text-diff/meta.ts'
import { meta as tokenCalculator } from '../tools/token-calculator/meta.ts'
import { meta as toolSchema } from '../tools/tool-schema/meta.ts'

/**
 * The tool catalogue. Only the short facts (name, title, description, h1,
 * intro, icon, category) live in the main bundle; each tool's widget and its
 * long-form copy load in that tool's own chunk (see pages/ToolPage.tsx).
 *
 * Order here is the display order on the home page within each category.
 * Must match tool-slugs.json and backend/config/tools.php (sync tests).
 */
export const catalog = {
  'spin-wheel': spinWheel,
  'image-compressor': imageCompressor,
  'qr-code-generator': qrCodeGenerator,
  'token-calculator': tokenCalculator,
  'agents-md': agentsMd,
  'tool-schema': toolSchema,
  'prompt-library': promptLibrary,
  'jsonl-validator': jsonlValidator,
  'arabic-text': arabicText,
  'json-toolkit': jsonToolkit,
  'text-diff': textDiff,
  'jwt-decoder': jwtDecoder,
  'cron-builder': cronBuilder,
  'mock-data': mockData,
  'svg-toolkit': svgToolkit,
  'favicon-generator': faviconGenerator,
  'og-image': ogImage,
  'code-image': codeImage,
  'component-playground': componentPlayground,
  'component-library': componentLibrary,
  'jpg-to-png': jpgToPng,
  'png-to-webp': pngToWebp,
} satisfies Record<string, ToolMeta>

export type ToolSlug = keyof typeof catalog
export const toolSlugs = Object.keys(catalog) as ToolSlug[]

export const isToolSlug = (value: string): value is ToolSlug =>
  Object.hasOwn(catalog, value)

export const toolText = (locale: Locale, slug: ToolSlug): ToolText =>
  catalog[slug].text[locale]

export const categories: ToolCategory[] = [
  'everyday',
  'ai',
  'data',
  'frontend',
  'convert',
]

export const slugsIn = (category: ToolCategory): ToolSlug[] =>
  toolSlugs.filter((slug) => catalog[slug].category === category)

/** Up to three other tools: same category first, then the rest in order. */
export function related(slug: ToolSlug): ToolSlug[] {
  const own = catalog[slug].category
  const others = toolSlugs.filter((s) => s !== slug)
  return [
    ...others.filter((s) => catalog[s].category === own),
    ...others.filter((s) => catalog[s].category !== own),
  ].slice(0, 3)
}
