// Build-time only (scripts/prerender.mjs). Never deployed or run on the server.
import { prerender } from 'react-dom/static'
import { App } from './App.tsx'
import type { Route } from './routes.ts'

export { appRoutes, isIndexable, pathFor, publicRoutes } from './routes.ts'
export { absoluteUrl, pageHead, renderHeadTags } from './seo.ts'
export { siteUrl } from './site.ts'

/** Waits for lazy tool chunks so the HTML contains the full page. */
export async function renderApp(route: Route | null): Promise<string> {
  const { prelude } = await prerender(<App route={route} />)
  return new Response(prelude).text()
}
