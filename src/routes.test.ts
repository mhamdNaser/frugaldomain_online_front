import { describe, expect, test } from 'vitest'
import { appRoutes, pathFor, publicRoutes, resolveRoute } from './routes.ts'

describe('resolveRoute', () => {
  test.each([
    ['/en/', { kind: 'home', locale: 'en' }],
    ['/ar', { kind: 'home', locale: 'ar' }],
    ['/ar/privacy', { kind: 'page', locale: 'ar', page: 'privacy' }],
    ['/en/account/', { kind: 'account', locale: 'en', page: 'overview' }],
    ['/ar/account/login', { kind: 'account', locale: 'ar', page: 'login' }],
    [
      '/ar/tools/qr-code-generator',
      { kind: 'tool', locale: 'ar', slug: 'qr-code-generator' },
    ],
  ])('%s resolves', (path, expected) => {
    expect(resolveRoute(path)).toEqual(expected)
  })

  test.each([
    '/',
    '/fr/',
    '/en/tools',
    '/en/tools/unknown-tool',
    '/en/tools/qr-code-generator/',
    '/en/tools/qr-code-generator/extra',
    '/en/about/',
    '/en/privacy/extra',
    '/en/account/overview',
    '/en/account/login/',
    '/en/account/admin',
  ])('%s is not found', (path) => {
    expect(resolveRoute(path)).toBeNull()
  })
})

test('every generated route round-trips through its path', () => {
  for (const route of [...publicRoutes(), ...appRoutes()]) {
    expect(resolveRoute(pathFor(route))).toEqual(route)
  }
})
