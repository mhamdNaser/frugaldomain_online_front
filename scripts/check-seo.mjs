// SEO gate for ../build. Exits 1 on any violation. Runs as the last step of `npm run build`.
import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'

const buildDir = resolve(import.meta.dirname, '../../build')
const errors = []
const fail = (msg) => errors.push(msg)

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map((e) =>
      // build/components/** are sandboxed component templates, not site pages: they
      // carry inline scripts/styles under their own CSP (public/components/.htaccess:
      // CSP sandbox, default-src 'none', noindex), so the page checks do not apply.
      dir === buildDir && e.isDirectory() && e.name === 'components'
        ? []
        : e.isDirectory()
          ? htmlFiles(join(dir, e.name))
          : e.name.endsWith('.html')
            ? [join(dir, e.name)]
            : [],
    ),
  )
  return nested.flat()
}

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1]
const all = (html, re) => [...html.matchAll(re)].map((m) => m[0])

const robots = await readFile(join(buildDir, 'robots.txt'), 'utf8')
const sitemapUrl = robots.match(/^Sitemap: (.+)$/m)?.[1]
if (!sitemapUrl) fail('robots.txt: missing Sitemap line')
if (/^Disallow: \/\s*$/m.test(robots)) fail('robots.txt: blocks the whole site')
const origin = sitemapUrl ? new URL(sitemapUrl).origin : ''

const urlFor = (file) => {
  const rel = relative(buildDir, file).split(sep).join('/')
  return `${origin}/${rel.replace(/index\.html$/, '').replace(/\.html$/, '')}`
}

// Every inline <script> must be allowed by its sha256 in the CSP, or browsers block it.
const htaccess = await readFile(join(buildDir, '.htaccess'), 'utf8')
const cspHashes = new Set(
  [...htaccess.matchAll(/'(sha256-[A-Za-z0-9+/=]+)'/g)].map((m) => m[1]),
)
const checkInlineScripts = (name, html) => {
  for (const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const hash = `sha256-${createHash('sha256').update(m[1]).digest('base64')}`
    if (!cspHashes.has(hash))
      fail(`${name}: inline script hash ${hash} missing from CSP`)
  }
}

const pages = new Map() // canonical → { lang, alternates }
const titles = new Map()
const descriptions = new Map()
const privateUrls = new Set()

if (await readFile(join(buildDir, 'index.html')).catch(() => null))
  fail('index.html (empty SPA shell) must not be deployed')

for (const file of await htmlFiles(buildDir)) {
  const html = await readFile(file, 'utf8')
  const name = relative(buildDir, file)
  checkInlineScripts(name, html)
  // style-src 'self' blocks style="..." attributes: they would silently not apply.
  if (/<[a-z][^>]*\sstyle="/i.test(html))
    fail(`${name}: inline style attribute (blocked by CSP)`)

  if (name === '404.html') {
    if (!/<meta name="robots" content="noindex"/.test(html))
      fail('404.html: missing noindex')
    continue
  }

  const expected = urlFor(file)
  const htmlTag = html.match(/<html[^>]*>/)?.[0] ?? ''
  const lang = attr(htmlTag, 'lang')
  const dir = attr(htmlTag, 'dir')
  if (!lang) fail(`${name}: <html> has no lang`)
  if (dir !== (lang === 'ar' ? 'rtl' : 'ltr'))
    fail(`${name}: dir="${dir}" for lang="${lang}"`)

  // Private app pages (account, admin): must be noindex and must stay out of the sitemap.
  if (/\/(account|admin)(\/|$)/.test(new URL(expected).pathname)) {
    if (!/<meta name="robots" content="noindex/.test(html))
      fail(`${name}: private page without noindex`)
    privateUrls.add(expected)
    continue
  }

  const titleTags = all(html, /<title>[^<]*<\/title>/g)
  if (titleTags.length !== 1)
    fail(`${name}: expected 1 <title>, found ${titleTags.length}`)
  const title = titleTags[0]?.slice(7, -8) ?? ''
  if (!title) fail(`${name}: empty title`)
  if (titles.has(title))
    fail(`${name}: duplicate title with ${titles.get(title)}`)
  titles.set(title, name)

  const description = attr(
    html.match(/<meta name="description"[^>]*>/)?.[0] ?? '',
    'content',
  )
  if (!description) fail(`${name}: missing meta description`)
  else {
    if (descriptions.has(description)) fail(`${name}: duplicate description`)
    descriptions.set(description, name)
  }

  if (/noindex/i.test(html)) fail(`${name}: contains noindex`)

  const canonicals = all(html, /<link rel="canonical"[^>]*>/g)
  const canonical = attr(canonicals[0] ?? '', 'href')
  if (canonicals.length !== 1 || canonical !== expected)
    fail(`${name}: canonical "${canonical}" should be "${expected}"`)

  const alternates = Object.fromEntries(
    all(html, /<link rel="alternate" hreflang="[^"]+" href="[^"]+"[^>]*>/g).map(
      (tag) => [attr(tag, 'hreflang'), attr(tag, 'href')],
    ),
  )
  if (alternates[lang] !== expected)
    fail(`${name}: hreflang ${lang} is not self-referencing`)
  if (!alternates['x-default']) fail(`${name}: missing x-default hreflang`)

  for (const tag of ['og:title', 'og:description', 'og:url']) {
    if (!html.includes(`property="${tag}"`)) fail(`${name}: missing ${tag}`)
  }

  for (const json of html.matchAll(
    /<script type="application\/ld\+json">([^<]*)<\/script>/g,
  )) {
    try {
      JSON.parse(json[1])
    } catch {
      fail(`${name}: invalid JSON-LD`)
    }
  }

  if (!/<h1[\s>]/.test(html)) fail(`${name}: no <h1> in prerendered HTML`)
  pages.set(expected, { name, alternates })
}

// hreflang must be reciprocal and only point at real pages.
for (const [url, { name, alternates }] of pages) {
  for (const [hreflang, href] of Object.entries(alternates)) {
    const target = pages.get(href)
    if (!target) fail(`${name}: hreflang ${hreflang} → ${href} is not a page`)
    else if (!Object.values(target.alternates).includes(url))
      fail(`${name}: ${href} does not link back (hreflang not reciprocal)`)
  }
}

const sitemap = await readFile(join(buildDir, 'sitemap.xml'), 'utf8')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
const pageUrls = [...pages.keys()]
for (const url of pageUrls)
  if (!locs.includes(url)) fail(`sitemap.xml: missing ${url}`)
for (const loc of locs)
  if (!pages.has(loc)) fail(`sitemap.xml: ${loc} is not a page`)
if (new Set(locs).size !== locs.length) fail('sitemap.xml: duplicate <loc>')
for (const loc of locs)
  if (privateUrls.has(loc)) fail(`sitemap.xml: private page ${loc}`)
if (privateUrls.size === 0)
  fail('no private pages found (account shells missing?)')

if (errors.length) {
  console.error(
    `SEO check FAILED (${errors.length}):\n- ${errors.join('\n- ')}`,
  )
  process.exit(1)
}
console.log(
  `SEO check passed: ${pages.size} pages, sitemap ${locs.length} URLs`,
)
