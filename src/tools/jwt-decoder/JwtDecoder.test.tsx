import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import JwtDecoder from './JwtDecoder.tsx'

const b64 = (o: unknown) =>
  btoa(JSON.stringify(o))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')

test('sample: decodes, flags expiry, verifies the signature', async () => {
  render(<JwtDecoder locale="en" />)
  expect(screen.getByText(/never leave this browser/)).toBeDefined()
  expect(
    await screen.findByText('Signature verified with this secret (HS256).'),
  ).toBeDefined()
  expect(screen.getByText('Expired: exp is in the past.')).toBeDefined()
  expect(screen.getByText('Issuer: who created the token')).toBeDefined()
  // exp rendered as a human date with UTC.
  expect(screen.getByText('2025-06-15T16:06:40Z')).toBeDefined()

  fireEvent.change(screen.getByLabelText('Shared secret (HMAC)'), {
    target: { value: 'wrong' },
  })
  expect(
    await screen.findByText(
      'Invalid signature: it does not match this secret.',
    ),
  ).toBeDefined()
})

test('Arabic: alg none is rejected as unverified', async () => {
  render(<JwtDecoder locale="ar" />)
  fireEvent.change(screen.getByLabelText('توكن JSON Web Token'), {
    target: { value: `${b64({ alg: 'none' })}.${b64({ sub: '1' })}.` },
  })
  expect(
    await screen.findByText(
      'لم يُتحقَّق منه: قيمة alg ‏«none» تعني أنه لا توقيع أصلًا.',
    ),
  ).toBeDefined()
  expect(screen.getByText(/لا توقيع للتوكن/).className).toBe('bad')
})

test('a broken token shows an alert', () => {
  render(<JwtDecoder locale="en" />)
  fireEvent.change(screen.getByLabelText('JSON Web Token'), {
    target: { value: 'abc.def' },
  })
  expect(screen.getByRole('alert').textContent).toBe(
    'A JWT has three dot-separated parts; this has 2.',
  )
})
