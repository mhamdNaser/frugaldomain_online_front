import { lazy, type ComponentType } from 'react'
import type { ToolSlug } from '../content/tools.ts'
import type { Locale } from '../i18n.ts'
import type { ToolDetails } from './types.ts'

export interface ToolChunk {
  Widget: ComponentType<{ locale: Locale }>
  details: ToolDetails
}

type Loader = () => Promise<
  [{ default: ToolChunk['Widget'] }, { details: ToolDetails }]
>

// Static import strings so Vite emits one chunk per tool (widget + its copy).
const loaders: Record<ToolSlug, Loader> = {
  'spin-wheel': () =>
    Promise.all([
      import('./spin-wheel/index.tsx'),
      import('./spin-wheel/content.ts'),
    ]),
  'image-compressor': () =>
    Promise.all([
      import('./image-compressor/index.tsx'),
      import('./image-compressor/content.ts'),
    ]),
  'qr-code-generator': () =>
    Promise.all([
      import('./qr-code-generator/index.tsx'),
      import('./qr-code-generator/content.ts'),
    ]),
  'token-calculator': () =>
    Promise.all([
      import('./token-calculator/index.tsx'),
      import('./token-calculator/content.ts'),
    ]),
  'agents-md': () =>
    Promise.all([
      import('./agents-md/index.tsx'),
      import('./agents-md/content.ts'),
    ]),
  'tool-schema': () =>
    Promise.all([
      import('./tool-schema/index.tsx'),
      import('./tool-schema/content.ts'),
    ]),
  'prompt-library': () =>
    Promise.all([
      import('./prompt-library/index.tsx'),
      import('./prompt-library/content.ts'),
    ]),
  'jsonl-validator': () =>
    Promise.all([
      import('./jsonl-validator/index.tsx'),
      import('./jsonl-validator/content.ts'),
    ]),
  'arabic-text': () =>
    Promise.all([
      import('./arabic-text/index.tsx'),
      import('./arabic-text/content.ts'),
    ]),
  'json-toolkit': () =>
    Promise.all([
      import('./json-toolkit/index.tsx'),
      import('./json-toolkit/content.ts'),
    ]),
  'text-diff': () =>
    Promise.all([
      import('./text-diff/index.tsx'),
      import('./text-diff/content.ts'),
    ]),
  'jwt-decoder': () =>
    Promise.all([
      import('./jwt-decoder/index.tsx'),
      import('./jwt-decoder/content.ts'),
    ]),
  'cron-builder': () =>
    Promise.all([
      import('./cron-builder/index.tsx'),
      import('./cron-builder/content.ts'),
    ]),
  'mock-data': () =>
    Promise.all([
      import('./mock-data/index.tsx'),
      import('./mock-data/content.ts'),
    ]),
  'svg-toolkit': () =>
    Promise.all([
      import('./svg-toolkit/index.tsx'),
      import('./svg-toolkit/content.ts'),
    ]),
  'favicon-generator': () =>
    Promise.all([
      import('./favicon-generator/index.tsx'),
      import('./favicon-generator/content.ts'),
    ]),
  'og-image': () =>
    Promise.all([
      import('./og-image/index.tsx'),
      import('./og-image/content.ts'),
    ]),
  'code-image': () =>
    Promise.all([
      import('./code-image/index.tsx'),
      import('./code-image/content.ts'),
    ]),
  'component-playground': () =>
    Promise.all([
      import('./component-playground/index.tsx'),
      import('./component-playground/content.ts'),
    ]),
  'component-library': () =>
    Promise.all([
      import('./component-library/index.tsx'),
      import('./component-library/content.ts'),
    ]),
  'jpg-to-png': () =>
    Promise.all([
      import('./jpg-to-png/index.tsx'),
      import('./jpg-to-png/content.ts'),
    ]),
  'png-to-webp': () =>
    Promise.all([
      import('./png-to-webp/index.tsx'),
      import('./png-to-webp/content.ts'),
    ]),
}

export type BodyProps = { locale: Locale; slug: ToolSlug }
type Frame = ComponentType<BodyProps & ToolChunk>

/**
 * The tool's lazy page body: loads its chunk, then renders `Frame` (the shared
 * sections around the widget) with it.
 * Call once per slug at module level (see ToolPage).
 */
export function toolBody(slug: ToolSlug, Frame: Frame) {
  return lazy(async () => {
    const [widget, content] = await loaders[slug]()
    const Loaded = (props: BodyProps) => (
      <Frame {...props} Widget={widget.default} details={content.details} />
    )
    return { default: Loaded }
  })
}
