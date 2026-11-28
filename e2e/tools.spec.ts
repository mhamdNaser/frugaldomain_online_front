import { expect, test } from '@playwright/test'
import slugs from '../src/content/tool-slugs.json' with { type: 'json' }

/**
 * Every tool page, in both languages: hydrates, loads its widget chunk, and
 * logs no error (CSP violations and hydration mismatches are console errors).
 * Runs against the production build (vite preview).
 */
for (const locale of ['en', 'ar'] as const) {
  test(`all ${slugs.length} tool pages load cleanly (${locale})`, async ({
    page,
  }) => {
    test.setTimeout(120_000)
    const errors: string[] = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`${page.url()}: ${m.text()}`)
    })
    page.on('pageerror', (e) => errors.push(`${page.url()}: ${e.message}`))

    for (const slug of slugs) {
      await page.goto(`/${locale}/tools/${slug}`)
      await expect(page.locator('h1')).toBeVisible()
      // The Suspense fallback is gone once the tool chunk has rendered.
      await expect(
        page.getByText(locale === 'ar' ? 'جارٍ تحميل الأداة…' : 'Loading tool…'),
      ).toHaveCount(0)
      await expect(page.locator('#faq')).toBeVisible()
    }
    expect(errors).toEqual([])
  })
}

test('JSON toolkit formats input in the browser', async ({ page }) => {
  await page.goto('/en/tools/json-toolkit')
  const input = page.locator('textarea').first()
  await input.fill('{"b":1,"a":[true,null]}')
  await expect(page.locator('body')).toContainText('"a": [')
})
