// Regenerates brand files in public/ from src/brand/mark.svg. Run after changing the logo:
//   node scripts/render-brand.mjs
// Uses the installed Edge through Playwright (no browser download).
import { chromium } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname, '..')
const pub = join(root, 'public')
const mark = (await readFile(join(root, 'src/brand/mark.svg'), 'utf8')).trim()
// Square, full-bleed variant: platforms round icons themselves (rounded corners would show black).
const square = mark.replace('rx="14"', 'rx="0"')
const font = async (subset) =>
  (
    await readFile(
      join(
        root,
        `node_modules/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-${subset}.woff2`,
      ),
    )
  ).toString('base64')

await writeFile(join(pub, 'favicon.svg'), `${mark}\n`)

const browser = await chromium.launch({ channel: 'msedge' })
const page = await browser.newPage({ deviceScaleFactor: 1 })

async function shot(file, width, height, body) {
  await page.setViewportSize({ width, height })
  await page.setContent(
    `<!doctype html><html><head><style>
      @font-face { font-family: Readex; src: url(data:font/woff2;base64,${await font('latin-600-normal')}) format('woff2'); font-weight: 600; }
      @font-face { font-family: Readex; src: url(data:font/woff2;base64,${await font('arabic-600-normal')}) format('woff2'); font-weight: 600; unicode-range: U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF; }
      html, body { margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; }
      svg { display: block; }
    </style></head><body>${body}</body></html>`,
  )
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: join(pub, file), omitBackground: false })
}

const icon = (size, padding) =>
  `<div style="width:${size}px;height:${size}px;background:#111827;display:grid;place-items:center">
     <div style="width:${size - 2 * padding}px;height:${size - 2 * padding}px">${square.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
   </div>`

await shot('apple-touch-icon.png', 180, 180, icon(180, 0))
await shot('icon-192.png', 192, 192, icon(192, 0))
await shot('icon-512.png', 512, 512, icon(512, 0))
// Maskable: Android may crop to a circle, so keep the mark inside the 80% safe zone.
await shot('icon-maskable-512.png', 512, 512, icon(512, 64))

await shot(
  'og-image.png',
  1200,
  630,
  `<div style="width:1200px;height:630px;background:#0A0F1C;font-family:Readex,sans-serif;color:#E8E6E1;display:flex;flex-direction:column;justify-content:center;padding:0 96px;box-sizing:border-box;position:relative">
     <div style="width:132px;height:132px;margin-bottom:44px">${mark.replace('<svg ', '<svg width="132" height="132" ')}</div>
     <div style="font-size:68px;font-weight:650;letter-spacing:-1px;line-height:1.05">Frugal Domain Online</div>
     <div style="font-size:34px;color:#9AA3B5;margin-top:22px">Free tools that run in your browser</div>
     <div dir="rtl" lang="ar" style="font-size:36px;color:#C9A96E;margin-top:10px;text-align:left">أدوات مجانية تعمل داخل متصفحك</div>
     <div style="position:absolute;inset:auto 0 0 0;height:14px;background:#1A202E"></div>
     <div style="position:absolute;right:96px;bottom:0;width:120px;height:14px;background:#C9A96E"></div>
   </div>`,
)

await browser.close()
console.log('brand files written to public/')
