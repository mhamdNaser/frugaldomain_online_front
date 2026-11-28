import { renderToString } from 'react-dom/server'
import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, test } from 'vitest'
import { STORAGE_KEY } from './library.ts'
import PromptLibrary from './PromptLibrary.tsx'

beforeEach(() => localStorage.clear())

test('fill variables, see what is missing, and the copy button is there', () => {
  render(<PromptLibrary locale="en" />)
  expect(
    screen
      .getByRole('button', { name: /Pull request review/ })
      .getAttribute('aria-current'),
  ).toBe('true')
  expect(screen.getByText(/2 variables in this prompt/)).toBeDefined()
  fireEvent.change(screen.getByLabelText('language'), {
    target: { value: 'TypeScript' },
  })
  const out = screen.getByLabelText('Final prompt') as HTMLTextAreaElement
  expect(out.value).toContain('a TypeScript codebase')
  expect(out.value).toContain('{{diff}}')
  expect(screen.getByText(/1 still unfilled: diff/)).toBeDefined()
  expect(
    screen.getByRole('button', { name: 'Copy filled prompt' }),
  ).toBeDefined()
})

test('Arabic: starters are in Arabic; an edit is saved and kept as a version', () => {
  render(<PromptLibrary locale="ar" />)
  fireEvent.click(screen.getByRole('button', { name: /اشرح هذا الخطأ/ }))
  const body = screen.getByLabelText('البرومبت') as HTMLTextAreaElement
  expect(body.getAttribute('dir')).toBe('auto')
  const before = body.value
  fireEvent.focus(body)
  fireEvent.change(body, { target: { value: 'نص جديد {{topic}}' } })
  fireEvent.blur(body)
  expect(screen.getByText('النسخ السابقة')).toBeDefined()
  expect(screen.getByLabelText('topic')).toBeDefined()

  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)!) as {
    body: string
    versions: { body: string }[]
  }[]
  const edited = saved.find((p) => p.body === 'نص جديد {{topic}}')!
  expect(edited.versions[0]!.body).toBe(before)
})

test('search filters the list; delete asks first', () => {
  render(<PromptLibrary locale="en" />)
  fireEvent.change(screen.getByLabelText('Search prompts'), {
    target: { value: 'json' },
  })
  expect(
    screen.queryByRole('button', { name: /Pull request review/ }),
  ).toBeNull()
  fireEvent.change(screen.getByLabelText('Search prompts'), {
    target: { value: 'zzz' },
  })
  expect(screen.getByText('Nothing matches that.')).toBeDefined()
  fireEvent.change(screen.getByLabelText('Search prompts'), {
    target: { value: '' },
  })

  fireEvent.click(screen.getByRole('button', { name: 'Delete prompt' }))
  fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }))
  expect(
    screen.queryByRole('button', { name: /Pull request review/ }),
  ).toBeNull()
  expect(screen.getByText('3 in this browser')).toBeDefined()
})

test('prerenders the same in both locales without inline styles', () => {
  for (const locale of ['en', 'ar'] as const) {
    const html = renderToString(<PromptLibrary locale={locale} />)
    expect(html).not.toMatch(/style=/)
    expect(renderToString(<PromptLibrary locale={locale} />)).toBe(html)
  }
})
