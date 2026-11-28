import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { PromoBanner } from './PromoBanner.tsx'

test.each(['en', 'ar'] as const)(
  '%s banner links to the matching locale with UTM tags',
  (locale) => {
    render(<PromoBanner locale={locale} placement="home" />)
    const link = screen.getByRole('link')
    const url = new URL(link.getAttribute('href')!)
    expect(url.origin).toBe('https://frugaldomain.site')
    expect(url.pathname).toBe(locale === 'ar' ? '/ar/' : '/')
    expect(url.searchParams.get('utm_source')).toBe('frugaldomain.online')
    expect(url.searchParams.get('utm_content')).toBe('home')
    expect(link.getAttribute('rel')).toBe('noopener')
    expect(screen.getByRole('complementary')).toBeDefined()
  },
)
