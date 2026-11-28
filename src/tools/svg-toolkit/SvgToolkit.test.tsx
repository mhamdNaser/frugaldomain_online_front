import { fireEvent, render, screen } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { beforeEach, expect, test, vi } from 'vitest'
import SvgToolkit from './SvgToolkit.tsx'

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
  URL.revokeObjectURL = vi.fn()
})

test('prerender has no parsed output and no style attributes', () => {
  const html = renderToString(<SvgToolkit locale="en" />)
  expect(html).toContain('Preparing…')
  expect(html).not.toContain('style=')
})

test('optimises the sample, shows sizes and notes, and previews via a blob image', async () => {
  render(<SvgToolkit locale="en" />)
  expect(await screen.findByText('Original')).toBeDefined()
  expect(screen.getByText(/Comments removed: 1/)).toBeDefined()
  const img = screen.getByRole('img', { name: 'Preview of the optimised SVG' })
  expect(img.getAttribute('src')).toBe('blob:preview')
  const code = screen.getByLabelText('Generated code')
  expect(code.textContent).toMatch(/^<svg/)
  expect(code.textContent).not.toContain('inkscape')

  fireEvent.click(screen.getByLabelText('React (TSX)'))
  expect(code.textContent).toContain(
    'export default function Icon(props: React.SVGProps<SVGSVGElement>)',
  )
})

test('unsafe content is removed and reported (Arabic)', async () => {
  render(<SvgToolkit locale="ar" />)
  fireEvent.change(screen.getByLabelText('كود SVG'), {
    target: {
      value:
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4" onload="alert(1)"><script>alert(2)</script><rect width="4" height="4"/></svg>',
    },
  })
  expect(await screen.findByText('عناصر غير آمنة أُزيلت: 2')).toBeDefined()
  const code = screen.getByLabelText('الكود المولَّد').textContent!
  expect(code).not.toMatch(/script|onload/)
})

test('invalid markup shows an alert', async () => {
  render(<SvgToolkit locale="en" />)
  fireEvent.change(screen.getByLabelText('SVG markup'), {
    target: { value: '<div>not svg</div>' },
  })
  expect((await screen.findByRole('alert')).textContent).toContain(
    'does not start with an <svg> element',
  )
  expect(
    (screen.getByRole('button', { name: 'Download PNG' }) as HTMLButtonElement)
      .disabled,
  ).toBe(true)
})
