import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import TextDiff from './TextDiff.tsx'

test('sample diff: counts, word marks and unified patch', () => {
  render(<TextDiff locale="en" />)
  expect(screen.getByText('4 changed, 1 added, 0 removed.')).toBeDefined()
  const out = screen.getByLabelText('Differences')
  expect(out.querySelectorAll('.diff-line.del').length).toBe(4)
  const marks = [...out.querySelectorAll('mark')].map((m) => m.textContent)
  expect(marks).toContain('unavailable."')

  fireEvent.click(screen.getByLabelText('Unified patch'))
  const patch = screen.getByLabelText('Unified patch', { selector: 'pre' })
  expect(patch.textContent).toContain('@@ -1,8 +1,9 @@')
  expect(patch.textContent).toContain('+  "retries": 5,')
})

test('JSON mode ignores key order; text is never rendered as HTML', () => {
  render(<TextDiff locale="en" />)
  fireEvent.change(screen.getByLabelText('Before (original)'), {
    target: { value: '{"a":1,"b":"<img src=x onerror=alert(1)>"}' },
  })
  fireEvent.change(screen.getByLabelText('After (changed)'), {
    target: { value: '{"b":"<img src=x onerror=alert(1)>","a":1}' },
  })
  expect(document.querySelector('pre img')).toBeNull()
  fireEvent.click(screen.getByLabelText('JSON (sorted keys)'))
  expect(
    screen.getByText('The two texts are identical with these options.'),
  ).toBeDefined()
})

test('Arabic: invalid JSON is announced as an alert', () => {
  render(<TextDiff locale="ar" />)
  fireEvent.change(screen.getByLabelText('بعد (المعدَّل)'), {
    target: { value: '{oops' },
  })
  fireEvent.click(screen.getByLabelText('JSON (مفاتيح مرتّبة)'))
  expect(screen.getByRole('alert').textContent).toBe(
    'نسخة «بعد» ليست JSON صالحًا.',
  )
})
