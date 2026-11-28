// Renders every public route to static HTML in ../build, plus 404.html, sitemap.xml and robots.txt.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const frontendDir = resolve(import.meta.dirname, '..')
const buildDir = resolve(frontendDir, '../build')
const ssr = await import(
  pathToFileURL(join(frontendDir, 'dist-ssr/entry-server.js')).href
)

const templatePath = join(buildDir, 'index.html')
const template = await readFile(templatePath, 'utf8')

// Preload the font subset each page needs (font-display: optional relies on it arriving early).
const assets = await readdir(join(buildDir, 'assets'))
const fontFile = (subset, weight) => {
  const name = assets.find((f) =>
    f.startsWith(`ibm-plex-sans-arabic-${subset}-${weight}-normal-`),
  )
  if (!name) throw new Error(`font ${subset} ${weight} missing from build`)
  return `<link rel="preload" href="/assets/${name}" as="font" type="font/woff2" crossorigin />`
}
// English: body (400) + headings (600), both ~20 KB.
// Arabic files are ~2x larger: preload only body text (the usual LCP element); 600 loads normally.
const fontPreloads = {
  en: `${fontFile('latin', 400)}\n    ${fontFile('latin', 600)}`,
  ar: fontFile('arabic', 400),
}

function fill(lang, dir, headTags, body) {
  const steps = [
    ['<html lang="en">', `<html lang="${lang}" dir="${dir}">`],
    [
      /<title>[^<]*<\/title>/,
      `${fontPreloads[lang] ?? fontPreloads.en}\n    ${headTags}`,
    ],
    ['<div id="root"></div>', `<div id="root">${body}</div>`],
  ]
  return steps.reduce((html, [from, to]) => {
    const next = html.replace(from, () => to)
    if (next === html) throw new Error(`Template marker not found: ${from}`)
    return next
  }, template)
}

const fileFor = (path) =>
  join(buildDir, path.endsWith('/') ? `${path}index.html` : `${path}.html`)

async function write(file, content) {
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, content)
}

const routes = [...ssr.publicRoutes(), ...ssr.appRoutes()]
const heads = [] // indexable pages only → sitemap
for (const route of routes) {
  const head = ssr.pageHead(route)
  const indexable = ssr.isIndexable(route)
  if (indexable) heads.push(head)
  const body = await ssr.renderApp(route)
  const robots = indexable ? 'index, follow' : 'noindex, nofollow'
  await write(
    fileFor(ssr.pathFor(route)),
    fill(head.lang, head.dir, ssr.renderHeadTags(head, robots), body),
  )
}

// 404: served by Apache's ErrorDocument with status 404; never indexed.
await write(
  join(buildDir, '404.html'),
  fill(
    'en',
    'ltr',
    '<title>Page not found | Frugal Domain Online</title>\n    <meta name="robots" content="noindex" />',
    await ssr.renderApp(null),
  ),
)

// The empty SPA shell must not be reachable as a page.
await rm(templatePath)

const xmlEscape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${heads
  .map(
    (h) => `  <url>
    <loc>${xmlEscape(h.canonical)}</loc>
${h.alternates
  .map(
    (a) =>
      `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${xmlEscape(a.href)}" />`,
  )
  .join('\n')}
  </url>`,
  )
  .join('\n')}
</urlset>
`
await write(join(buildDir, 'sitemap.xml'), sitemap)

await write(
  join(buildDir, 'robots.txt'),
  `User-agent: *
Disallow: /api/

Sitemap: ${ssr.absoluteUrl('/sitemap.xml')}
`,
)

console.log(
  `prerendered ${routes.length} pages + 404.html, sitemap.xml, robots.txt`,
)
