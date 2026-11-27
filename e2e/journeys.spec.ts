import { expect, test, type Page } from '@playwright/test'

/** Same-origin fetch from inside the page: exactly what the SPA itself would send. */
const statusOf = (page: Page, path: string) =>
  page.evaluate(
    (p) =>
      fetch(p, { headers: { Accept: 'application/json' } }).then(
        (r) => r.status,
      ),
    path,
  )

const email = `e2e-${Date.now()}@example.com`
const password = 'e2e-password-123'

test.describe.configure({ mode: 'serial' })

test('guest uses a tool without an account and without API calls', async ({
  page,
}) => {
  const apiCalls: string[] = []
  page.on('request', (r) => {
    if (r.url().includes('/api/')) apiCalls.push(r.url())
  })
  await page.goto('/en/tools/qr-code-generator')
  await page.getByLabel('Text or link to encode').fill('https://example.com')
  await expect(page.getByRole('img', { name: 'QR code preview' })).toBeVisible()
  await expect(
    page.getByRole('link', { name: 'Sign in to save this tool' }),
  ).toBeVisible()
  expect(apiCalls).toEqual([])
})

test('user registers in Arabic and lands on the account page', async ({
  page,
}) => {
  await page.goto('/ar/account/register')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await page.getByLabel('الاسم').fill('مستخدم تجريبي')
  await page.getByLabel('البريد الإلكتروني').fill(email)
  await page.getByLabel('كلمة المرور', { exact: true }).fill(password)
  await page.getByLabel('تأكيد كلمة المرور').fill(password)
  await page.getByRole('button', { name: 'إنشاء الحساب' }).click()

  await expect(page).toHaveURL(/\/ar\/account\/$/)
  await expect(page.getByText(email)).toBeVisible()
  await expect(page.getByText('يرجى تأكيد بريدك الإلكتروني')).toBeVisible()
})

test('wrong password shows a generic error; correct one signs in', async ({
  page,
}) => {
  await page.goto('/en/account/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill('not-the-password')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toHaveText(
    'Email or password is incorrect.',
  )

  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/en\/account\/$/)
})

test('signed-in user saves a favorite, sees it, removes it, logs out', async ({
  page,
}) => {
  await page.goto('/en/account/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/en\/account\/$/)
  await expect(
    page.getByText('You have not saved any tools yet.'),
  ).toBeVisible()

  await page.goto('/en/tools/image-compressor')
  const save = page.getByRole('button', { name: /Save to my tools/ })
  const [put] = await Promise.all([
    page.waitForResponse((r) =>
      r.url().includes('/api/v1/favorites/image-compressor'),
    ),
    save.click(),
  ])
  expect(put.status(), await put.text()).toBe(204)
  await expect(
    page.getByRole('button', { name: /Saved to my tools/ }),
  ).toHaveAttribute('aria-pressed', 'true')

  await page.goto('/en/account/')
  const item = page
    .getByRole('region', { name: 'Saved tools' })
    .getByRole('link', { name: 'Image compressor' })
  await expect(item).toBeVisible()
  await page.getByRole('button', { name: 'Remove Image compressor' }).click()
  await expect(item).toHaveCount(0)

  await page.getByRole('button', { name: 'Sign out' }).click()
  await expect(page).toHaveURL(/\/en\/$/)
  expect(await statusOf(page, '/api/v1/auth/user')).toBe(401)
})

test('account page redirects guests to login', async ({ page }) => {
  await page.goto('/en/account/')
  await expect(page).toHaveURL(/\/en\/account\/login$/)
})

test('server rejects unauthorized and forged requests', async ({ page }) => {
  await page.goto('/en/')
  const json = { Accept: 'application/json' }

  expect(
    (await page.request.get('/api/v1/favorites', { headers: json })).status(),
  ).toBe(401)

  // Real CSRF check (disabled in unit tests): a write without X-XSRF-TOKEN is refused.
  const forged = await page.request.post('/api/v1/auth/login', {
    headers: {
      ...json,
      'Content-Type': 'application/json',
      Origin: 'http://localhost:5173',
    },
    data: { email, password },
  })
  expect(forged.status()).toBe(419)

  // Signed in as a normal user: admin API is forbidden.
  await page.goto('/en/account/login')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/en\/account\/$/)
  expect(await statusOf(page, '/api/v1/admin/users')).toBe(403)
  expect(await statusOf(page, '/api/v1/favorites')).toBe(200)
})

test('visitor sends a message through the contact form', async ({ page }) => {
  await page.goto('/ar/contact')
  await page.getByLabel('الاسم').fill('زائر تجريبي')
  await page.getByLabel('البريد الإلكتروني').fill('visitor@example.com')
  await page.getByLabel('الموضوع').fill('اقتراح أداة')
  await page.getByLabel('الرسالة').fill('أتمنى إضافة أداة لضغط ملفات PDF.')
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/v1/contact')),
    page.getByRole('button', { name: 'أرسل الرسالة' }).click(),
  ])
  expect(response.status()).toBe(202)
  await expect(page.getByText('تم إرسال رسالتك')).toBeVisible()
})
