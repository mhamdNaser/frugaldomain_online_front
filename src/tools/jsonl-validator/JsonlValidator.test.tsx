import { renderToString } from 'react-dom/server'
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import JsonlValidator from './JsonlValidator.tsx'

test('the sample shows failing lines; filtering to errors lists them by number', () => {
  render(<JsonlValidator locale="en" />)
  expect(screen.getByText('2 lines would fail the upload.')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'Errors (2)' }))
  expect(screen.getByText('Line 4')).toBeDefined()
  expect(screen.getByText('Line 5')).toBeDefined()
  expect(screen.queryByText('Line 1')).toBeNull()
  expect(screen.getByText(/^Error: invalid JSON/)).toBeDefined()
  expect(
    screen.getByText(
      '2 of 5 lines would be kept, one compact JSON object per line.',
    ),
  ).toBeDefined()
})

test('Arabic: editing the text re-checks it and clear empties the list', () => {
  render(<JsonlValidator locale="ar" />)
  const box = screen.getByLabelText('مجموعة بيانات JSONL')
  expect(box.getAttribute('dir')).toBe('ltr')
  fireEvent.change(box, {
    target: {
      value:
        '{"messages":[{"role":"user","content":"مرحبًا، كيف يمكنني تغيير كلمة المرور؟"},{"role":"assistant","content":"افتح الإعدادات ثم اختر الأمان وكلمة المرور."}]}',
    },
  })
  expect(screen.getByText('لا أخطاء بنيوية.')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: 'مسح' }))
  expect(screen.getByText('الصق ملف JSONL أو افتحه لفحصه.')).toBeDefined()
})

test('a binary file is rejected with an alert', async () => {
  render(<JsonlValidator locale="en" />)
  fireEvent.change(screen.getByLabelText('Open a JSONL file'), {
    target: {
      files: [
        new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0])], 'x.jsonl'),
      ],
    },
  })
  expect((await screen.findByRole('alert')).textContent).toMatch(/UTF-8/)
})

test('prerenders the same in both locales without inline styles', () => {
  for (const locale of ['en', 'ar'] as const) {
    const html = renderToString(<JsonlValidator locale={locale} />)
    expect(html).not.toMatch(/style=/)
    expect(renderToString(<JsonlValidator locale={locale} />)).toBe(html)
  }
})
