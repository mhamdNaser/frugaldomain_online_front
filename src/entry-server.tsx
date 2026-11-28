// Build-time only (scripts/prerender.mjs). Never deployed or run on the server.
import { prerender } from 'react-dom/static'
import { App } from './App.tsx'
import type { Route } from './routes.ts'

export { appRoutes, isIndexable, pathFor, publicRoutes } from './routes.ts'
export { absoluteUrl, pageHead, renderHeadTags } from './seo.ts'
export { siteUrl } from './site.ts'

/**
 * Waits for lazy tool chunks so the HTML contains the full page.
 * progressiveChunkSize: never split large Suspense content into hidden <template>s plus
 * inline "$RC" scripts — the CSP would block those scripts and leave content hidden.
 * check-seo.mjs fails the build if any unexpected inline script appears.
 */
export async function renderApp(route: Route | null): Promise<string> {
  const { prelude } = await prerender(<App route={route} />, {
    progressiveChunkSize: Number.MAX_SAFE_INTEGER,
  })
  return new Response(prelude).text()
}
