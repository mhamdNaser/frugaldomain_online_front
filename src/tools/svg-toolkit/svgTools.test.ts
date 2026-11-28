import { describe, expect, test } from 'vitest'
import {
  isDangerousUrl,
  optimiseSvg,
  parseSvg,
  roundNumbers,
  shapeToPathData,
  sizedSvg,
  svgAspect,
  tidyPathData,
  toAndroidVector,
  toComponentName,
  toCssBackground,
  toDataUri,
  toFlutter,
  toJsx,
  toPathsOnly,
  toReactNative,
  toVue,
} from './svgTools.ts'

const SAMPLE = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="48" height="48">
  <!-- exported -->
  <metadata>Made with an app</metadata>
  <g inkscape:label="Layer 1">
    <circle cx="24.0000000" cy="24.00000" r="20.123456" fill="#2563eb"/>
  </g>
  <g></g>
</svg>`

const el = (markup: string) =>
  new DOMParser().parseFromString(
    `<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`,
    'image/svg+xml',
  ).documentElement.firstElementChild!

describe('parseSvg', () => {
  test('rejects empty, non-SVG, malformed and entity-bearing input', () => {
    expect(parseSvg('  ')).toMatchObject({ ok: false, error: 'empty' })
    expect(parseSvg('<html></html>')).toMatchObject({
      ok: false,
      error: 'notSvg',
    })
    expect(parseSvg('<svg><g></svg>')).toMatchObject({
      ok: false,
      error: 'invalid',
    })
    expect(
      parseSvg(
        '<!DOCTYPE svg [<!ENTITY a "aaaa">]><svg xmlns="http://www.w3.org/2000/svg">&a;</svg>',
      ),
    ).toMatchObject({ ok: false, error: 'entity' })
  })

  test('rejects input over 5 MB', () => {
    const big = `<svg xmlns="http://www.w3.org/2000/svg"><desc>${'a'.repeat(5 * 1024 * 1024)}</desc></svg>`
    expect(parseSvg(big)).toMatchObject({ ok: false, error: 'tooLarge' })
  })
})

describe('optimiseSvg', () => {
  test('removes comments, metadata, editor attributes and empty groups; rounds numbers; adds a viewBox', () => {
    const result = optimiseSvg(SAMPLE, { precision: 2 })
    if (!result.ok) throw new Error('expected ok')
    expect(result.svg).not.toContain('<!--')
    expect(result.svg).not.toContain('metadata')
    expect(result.svg).not.toContain('inkscape')
    expect(result.svg).toContain('r="20.12"')
    expect(result.svg).toContain('cx="24"')
    expect(result.svg).toContain('viewBox="0 0 48 48"')
    expect(result.svg).not.toMatch(/<g\/>|<g><\/g>/)
    expect(result.after).toBeLessThan(result.before)
    const keys = result.notes.map((n) => n.key)
    expect(keys).toEqual(
      expect.arrayContaining([
        'comments',
        'metadata',
        'editor',
        'emptyGroups',
        'viewBoxAdded',
      ]),
    )
    expect(keys).not.toContain('unsafe')
  })

  test('strips scripts, foreignObject, event handlers and javascript: links', () => {
    const evil = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" onload="alert(1)" viewBox="0 0 10 10">
      <script>alert(1)</script>
      <foreignObject><div xmlns="http://www.w3.org/1999/xhtml">x</div></foreignObject>
      <a href=" java&#x09;script:alert(1)"><rect width="5" height="5" onclick="x()"/></a>
      <a xlink:href="javascript:alert(2)"><circle r="1"/></a>
      <set attributeName="href" to="javascript:alert(3)"/>
      <rect width="1" height="1" fill="red"/>
    </svg>`
    const result = optimiseSvg(evil)
    if (!result.ok) throw new Error('expected ok')
    expect(result.svg).not.toMatch(/script|onload|onclick|foreignObject|<set/i)
    expect(result.svg).toContain('fill="red"')
    expect(result.notes.find((n) => n.key === 'unsafe')?.count).toBe(7)
  })

  test('keeps referenced ids when stripping ids, and can remove dimensions', () => {
    const source = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 10 10">
      <defs><linearGradient id="used"/><linearGradient id="unused"/></defs>
      <rect id="box" width="10" height="10" fill="url(#used)"/>
    </svg>`
    const result = optimiseSvg(source, {
      stripIds: true,
      stripDimensions: true,
    })
    if (!result.ok) throw new Error('expected ok')
    expect(result.svg).toContain('id="used"')
    expect(result.svg).not.toContain('id="unused"')
    expect(result.svg).not.toContain('id="box"')
    expect(result.svg).not.toMatch(/<svg[^>]* width=/)
  })

  test('can drop title and desc', () => {
    const source = `<svg xmlns="http://www.w3.org/2000/svg"><title>T</title><desc>D</desc><rect width="1" height="1"/></svg>`
    const kept = optimiseSvg(source)
    const dropped = optimiseSvg(source, { keepTitle: false })
    expect(kept.ok && kept.svg).toContain('<title>T</title>')
    expect(dropped.ok && dropped.svg).not.toContain('title')
  })
})

describe('numbers and paths', () => {
  test('rounds and tidies path data', () => {
    expect(roundNumbers('1.23456 -0.0001', 2)).toBe('1.23 0')
    expect(tidyPathData('M 16.0000 24.500 L 21.5 30 L 33 -17.5 Z', 1)).toBe(
      'M16 24.5L21.5 30L33-17.5Z',
    )
  })

  test('converts primitives to path data', () => {
    expect(
      shapeToPathData(el('<rect x="1" y="2" width="3" height="4"/>')),
    ).toBe('M1 2H4V6H1Z')
    expect(shapeToPathData(el('<line x1="0" y1="0" x2="5" y2="5"/>'))).toBe(
      'M0 0L5 5',
    )
    expect(shapeToPathData(el('<polygon points="0,0 10,0 5,8"/>'))).toBe(
      'M0 0L10 0L5 8Z',
    )
    expect(shapeToPathData(el('<polyline points="0 0 10 0 5 8"/>'))).toBe(
      'M0 0L10 0L5 8',
    )
    expect(shapeToPathData(el('<circle cx="5" cy="5" r="5"/>'))).toMatch(
      /^M0 5A5 5 0 1 0 10 5A5 5 0 1 0 0 5Z$/,
    )
  })
})

describe('conversions', () => {
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="i" data-x="1"><path d="M0 0h24v24H0z" fill-rule="evenodd" stroke-width="2"/><rect x="1" y="1" width="2" height="2"/></svg>`

  test('JSX and TSX use camelCase props, className and keep data- attributes', () => {
    const jsx = toJsx(icon, { name: 'Box' })
    if (!jsx.ok) throw new Error('expected ok')
    expect(jsx.code).toContain('export default function Box(props)')
    expect(jsx.code).toContain('className="i"')
    expect(jsx.code).toContain('data-x="1"')
    expect(jsx.code).toContain('fillRule="evenodd"')
    expect(jsx.code).toContain('strokeWidth="2"')
    expect(jsx.code).toContain('{...props}')
    const tsx = toJsx(icon, { name: 'Box', typescript: true })
    expect(tsx.ok && tsx.code).toContain('React.SVGProps<SVGSVGElement>')
  })

  test('React Native imports the elements it uses', () => {
    const rn = toReactNative(icon)
    expect(rn.ok && rn.code).toContain(
      'import Svg, { Path, Rect } from "react-native-svg"',
    )
    expect(rn.ok && rn.code).toContain('<Rect')
  })

  test('Vue, Flutter, paths-only, data URI and CSS', () => {
    expect(toVue(icon).ok && (toVue(icon) as { code: string }).code).toContain(
      '<template>',
    )
    const flutter = toFlutter(icon, { name: 'Box' })
    expect(flutter.ok && flutter.code).toContain('class Box extends')
    const paths = toPathsOnly(icon)
    expect(paths.ok && paths.code).not.toContain('<rect')
    expect(paths.ok && paths.converted).toBe(1)
    expect(toDataUri("<svg a='1'/>")).toBe(
      'data:image/svg+xml,%3Csvg%20a%3D%271%27%2F%3E',
    )
    expect(toCssBackground('<svg/>')).toContain(
      'background-image: url("data:image/svg+xml,',
    )
  })

  test('Android VectorDrawable converts shapes and reports what it cannot carry', () => {
    const source = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><text>Hi</text><linearGradient id="a"/><g transform="scale(2)"><circle cx="12" cy="12" r="4" fill="#f00"/></g></svg>`
    const result = toAndroidVector(source)
    if (!result.ok) throw new Error('expected ok')
    expect(result.code).toContain('android:viewportWidth="24"')
    expect(result.code).toContain('android:fillColor="#f00"')
    expect(result.androidWarnings?.map((w) => w.key).sort()).toEqual([
      'gradient',
      'groupTransform',
      'unsupported',
    ])
  })

  test('component names are valid identifiers', () => {
    expect(toComponentName('arrow-left icon.svg')).toBe('ArrowLeftIconSvg')
    expect(toComponentName('123')).toBe('Icon')
    expect(toComponentName('سهم')).toBe('Icon')
  })
})

describe('rasterising helpers', () => {
  test('aspect ratio from viewBox, then width/height', () => {
    expect(svgAspect('0 0 200 100', null, null)).toBe(2)
    expect(svgAspect(null, '30', '60')).toBe(0.5)
    expect(svgAspect(null, '100%', '50%')).toBe(1)
  })

  test('sizedSvg sets pixel dimensions and keeps the drawing scalable', () => {
    const sized = sizedSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"/>',
      512,
    )
    expect(sized).toMatchObject({ width: 512, height: 256 })
    expect(sized?.svg).toContain('viewBox="0 0 20 10"')
    expect(sized?.svg).toContain('width="512"')
  })

  test('isDangerousUrl sees through padding and case', () => {
    expect(isDangerousUrl(' JaVa\tScRiPt:alert(1)')).toBe(true)
    expect(isDangerousUrl('data:text/html,<b>')).toBe(true)
    expect(isDangerousUrl('#grad')).toBe(false)
  })
})
