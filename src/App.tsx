import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useState } from 'react'
import { createQueryClient } from './api/queries.ts'
import { HomePage } from './pages/HomePage.tsx'
import { Layout } from './pages/Layout.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { ToolPage } from './pages/ToolPage.tsx'
import type { Route } from './routes.ts'

// Account UI is only downloaded on account pages.
const AccountPage = lazy(() =>
  import('./pages/account/AccountPage.tsx').then((m) => ({
    default: m.AccountPage,
  })),
)

// Site pages (about, FAQ, legal, contact) carry long text in two languages: own chunk.
const InfoPage = lazy(() =>
  import('./pages/InfoPage.tsx').then((m) => ({ default: m.InfoPage })),
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage.tsx').then((m) => ({ default: m.ContactPage })),
)

// Super admin dashboard: only admins ever download this chunk.
const AdminPage = lazy(() =>
  import('./pages/admin/AdminPage.tsx').then((m) => ({ default: m.AdminPage })),
)

/** `route === null` renders the bilingual 404 page. */
export function App({ route }: { route: Route | null }) {
  const [queryClient] = useState(createQueryClient)
  if (!route) return <NotFoundPage />
  return (
    <QueryClientProvider client={queryClient}>
      <Layout route={route}>
        {route.kind === 'home' && <HomePage locale={route.locale} />}
        {route.kind === 'tool' && (
          <ToolPage locale={route.locale} slug={route.slug} />
        )}
        {route.kind === 'page' && (
          <Suspense fallback={null}>
            {route.page === 'contact' ? (
              <ContactPage locale={route.locale} />
            ) : (
              <InfoPage locale={route.locale} page={route.page} />
            )}
          </Suspense>
        )}
        {route.kind === 'admin' && (
          <Suspense fallback={null}>
            <AdminPage locale={route.locale} page={route.page} />
          </Suspense>
        )}
        {route.kind === 'account' && (
          <Suspense fallback={null}>
            <AccountPage locale={route.locale} page={route.page} />
          </Suspense>
        )}
      </Layout>
    </QueryClientProvider>
  )
}
