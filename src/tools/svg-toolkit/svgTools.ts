/**
 * SVG optimisation, sanitising and framework conversion, in the browser.
 *
 * The user's SVG is untrusted markup. It is parsed with DOMParser into a
 * detached document that is never attached to the page, and every output is
 * built from a copy that has had scripts, event handlers and javascript: URLs
 * removed. The optimiser is conservative: nothing that could change how the
 * drawing looks is touched.
 *
 * Browser-only (DOMParser, XMLSerializer): call from effects, handlers or
 * after hydration, never during the prerender.
 */

export const MAX_SVG_BYTES = 5 * 1024 * 1024
const SVG_NS = 'http://www.w3.org/2000/svg'
const XHTML_NS = 'http://www.w3.org/1999/xhtml'

export type SvgError = 'empty' | 'tooLarge' | 'entity' | 'invalid' | 'notSvg'

export type NoteKey =
  | 'unsafe'
  | 'comments'
  | 'metadata'
  | 'editor'
  | 'emptyGroups'
  | 'viewBoxAdded'
  | 'dimensionsRemoved'

export interface Note {
  key: NoteKey
  count: number
}

export type Parsed =
  | { ok: true; doc: Document; root: Element }
  | { ok: false; error: SvgError; detail?: string }

export const byteLength = (text: string): number =>
  new TextEncoder().encode(text).length

/* ------------------------------------------------------------------ parse */

export function parseSvg(source: string): Parsed {
  const text = source.trim()
  if (!text) return { ok: false, error: 'empty' }
  if (text.length > MAX_SVG_BYTES || byteLength(text) > MAX_SVG_BYTES)
    return { ok: false, error: 'tooLarge' }
  // Entity declarations are how "billion laughs" and XXE payloads start; an
  // icon never needs them.
  if (/<!ENTITY/i.test(text)) return { ok: false, error: 'entity' }

  const doc = new DOMParser().parseFromString(text, 'image/svg+xml')
  const failure = doc.getElementsByTagName('parsererror')[0]
  if (failure) {
    const detail = (failure.textContent ?? '')
      .split('\n')
      .map((line) => line.trim())
      .find(Boolean)
    return { ok: false, error: 'invalid', detail: detail?.slice(0, 200) }
  }
  const root = doc.documentElement
  if (!root || root.localName.toLowerCase() !== 'svg')
    return { ok: false, error: 'notSvg' }
  return { ok: true, doc, root }
}

/* --------------------------------------------------------------- sanitise */

const DANGEROUS_ELEMENTS = new Set(['script', 'foreignobject', 'handler'])
const ANIMATION_ELEMENTS = new Set([
  'animate',
  'set',
  'animatemotion',
  'animatetransform',
])

/** True for javascript:, vbscript: and HTML data: URLs, however they are padded. */
export function isDangerousUrl(value: string): boolean {
  // Browsers ignore whitespace and control characters inside the scheme.
  // eslint-disable-next-line no-control-regex
  const compact = value.replace(/[\s\u0000-\u001f]+/g, '').toLowerCase()
  return (
    compact.includes('javascript:') ||
    compact.includes('vbscript:') ||
    compact.startsWith('data:text/html')
  )
}

/**
 * Removes everything in the tree that can run code: <script>, <foreignObject>
 * (it can hold HTML), animations that rewrite a link, on* handlers and
 * javascript: URLs. Returns how many items were removed.
 */
export function sanitiseTree(root: Element): number {
  let removed = 0
  const walk = (element: Element) => {
    for (const child of Array.from(element.children)) {
      const tag = child.localName.toLowerCase()
      const animatesLink =
        ANIMATION_ELEMENTS.has(tag) &&
        /href/i.test(child.getAttribute('attributeName') ?? '')
      if (
        DANGEROUS_ELEMENTS.has(tag) ||
        child.namespaceURI === XHTML_NS ||
        animatesLink
      ) {
        child.remove()
        removed++
        continue
      }
      walk(child)
    }
    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase()
      const local = attribute.localName.toLowerCase()
      if (
        local.startsWith('on') ||
        name.startsWith('on') ||
        isDangerousUrl(attribute.value)
      ) {
        element.removeAttribute(attribute.name)
        removed++
      }
    }
  }
  walk(root)
  return removed
}

/* --------------------------------------------------------------- optimise */

const EDITOR_PREFIXES = [
  'inkscape',
  'sodipodi',
  'sketch',
  'figma',
  'adobe',
  'illustrator',
  'serif',
]

const JUNK_ATTRIBUTES = new Set([
  'xmlns:inkscape',
  'xmlns:sodipodi',
  'xmlns:sketch',
  'xmlns:figma',
  'xmlns:serif',
  'xml:space',
  'enable-background',
  'data-name',
  'version',
])

const NUMERIC_ATTRIBUTES = new Set([
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'width',
  'height',
  'stroke-width',
  'offset',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'stroke-dashoffset',
])

const isEditorName = (name: string) =>
  EDITOR_PREFIXES.some((prefix) => name.startsWith(`${prefix}:`))

export function roundNumber(value: string, places: number): string {
  const n = Number(value)
  if (!Number.isFinite(n)) return value
  const factor = 10 ** places
  const rounded = Math.round(n * factor) / factor
  return String(Object.is(rounded, -0) ? 0 : rounded)
}

/** Rounds every number inside path data, a points list or a transform. */
export const roundNumbers = (text: string, places: number): string =>
  text.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi, (match) =>
    roundNumber(match, places),
  )

/** Path data with the separators collapsed. */
export const tidyPathData = (d: string, places: number): string =>
  roundNumbers(d, places)
    .replace(/,/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s*([MmLlHhVvCcSsQqTtAaZz])\s*/g, '$1')
    .replace(/ -/g, '-')
    .trim()

export interface OptimiseOptions {
  precision?: number
  stripIds?: boolean
  stripDimensions?: boolean
  keepTitle?: boolean
}

export type OptimiseResult =
  | { ok: true; svg: string; notes: Note[]; before: number; after: number }
  | { ok: false; error: SvgError; detail?: string }

/** Every id referenced by url(#id), href="#id" or a #id selector in <style>. */
function referencedIds(root: Element): Set<string> {
  const ids = new Set<string>()
  const visit = (element: Element) => {
    for (const attribute of Array.from(element.attributes)) {
      for (const match of attribute.value.matchAll(
        /url\(\s*['"]?#([^\s)'"]+)/g,
      ))
        ids.add(match[1]!)
      if (attribute.localName === 'href' && attribute.value.startsWith('#'))
        ids.add(attribute.value.slice(1))
    }
    if (element.localName === 'style')
      for (const match of (element.textContent ?? '').matchAll(/#([\w-]+)/g))
        ids.add(match[1]!)
    for (const child of Array.from(element.children)) visit(child)
  }
  visit(root)
  return ids
}

export function optimiseSvg(
  source: string,
  options: OptimiseOptions = {},
): OptimiseResult {
  const {
    precision = 2,
    stripIds = false,
    stripDimensions = false,
    keepTitle = true,
  } = options
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const { doc, root } = parsed
  const notes: Note[] = []
  const note = (key: NoteKey, count = 1) => {
    if (count > 0) notes.push({ key, count })
  }

  note('unsafe', sanitiseTree(root))

  const referenced = referencedIds(root)

  const walker = doc.createTreeWalker(
    root,
    NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_PROCESSING_INSTRUCTION,
  )
  const comments: Node[] = []
  while (walker.nextNode()) comments.push(walker.currentNode)
  for (const node of comments) node.parentNode?.removeChild(node)
  note('comments', comments.length)

  let editor = 0
  let metadata = 0
  let emptied = 0

  const clean = (element: Element) => {
    const tag = element.localName.toLowerCase()
    if (isEditorName(element.nodeName)) {
      element.remove()
      editor++
      return
    }
    if (tag === 'metadata') {
      element.remove()
      metadata++
      return
    }
    if (!keepTitle && (tag === 'title' || tag === 'desc')) {
      element.remove()
      return
    }

    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name
      const value = attribute.value
      if (isEditorName(name) || JUNK_ATTRIBUTES.has(name)) {
        element.removeAttribute(name)
        editor++
      } else if (name === 'id' && stripIds && !referenced.has(value)) {
        element.removeAttribute(name)
      } else if (name === 'd') {
        element.setAttribute(name, tidyPathData(value, precision))
      } else if (name === 'points' || name === 'viewBox') {
        element.setAttribute(
          name,
          roundNumbers(value, precision).replace(/\s+/g, ' ').trim(),
        )
      } else if (name === 'transform') {
        element.setAttribute(name, roundNumbers(value, precision))
      } else if (NUMERIC_ATTRIBUTES.has(name) && /^-?[\d.]+$/.test(value)) {
        element.setAttribute(name, roundNumber(value, precision))
      }
    }

    for (const child of Array.from(element.children)) clean(child)

    if (
      (tag === 'g' || tag === 'defs') &&
      element !== root &&
      element.childNodes.length === 0 &&
      element.attributes.length === 0
    ) {
      element.remove()
      emptied++
    }
  }
  clean(root)
  // Whitespace-only text left between removed elements.
  const prune = (element: Element) => {
    for (const child of Array.from(element.childNodes)) {
      if (child.nodeType === 3 && !(child.textContent ?? '').trim()) {
        const parentTag = element.localName.toLowerCase()
        if (parentTag !== 'text' && parentTag !== 'tspan') child.remove()
      } else if (child.nodeType === 1) prune(child as Element)
    }
  }
  prune(root)
  // A second pass catches groups that only held whitespace.
  const dropEmpty = (element: Element) => {
    for (const child of Array.from(element.children)) {
      dropEmpty(child)
      const tag = child.localName.toLowerCase()
      if (
        (tag === 'g' || tag === 'defs') &&
        child.childNodes.length === 0 &&
        child.attributes.length === 0
      ) {
        child.remove()
        emptied++
      }
    }
  }
  dropEmpty(root)

  note('metadata', metadata)
  note('editor', editor)
  note('emptyGroups', emptied)

  if (!root.getAttribute('viewBox')) {
    const width = parseFloat(root.getAttribute('width') ?? '')
    const height = parseFloat(root.getAttribute('height') ?? '')
    if (Number.isFinite(width) && Number.isFinite(height)) {
      root.setAttribute(
        'viewBox',
        `0 0 ${roundNumber(String(width), precision)} ${roundNumber(String(height), precision)}`,
      )
      note('viewBoxAdded')
    }
  }

  if (
    stripDimensions &&
    (root.hasAttribute('width') || root.hasAttribute('height'))
  ) {
    root.removeAttribute('width')
    root.removeAttribute('height')
    note('dimensionsRemoved')
  }

  if (root.namespaceURI !== SVG_NS && !root.getAttribute('xmlns'))
    root.setAttribute('xmlns', SVG_NS)

  const svg = new XMLSerializer()
    .serializeToString(root)
    .replace(/>\s+</g, '><')
    .trim()
  return {
    ok: true,
    svg,
    notes,
    before: byteLength(source),
    after: byteLength(svg),
  }
}

/* ------------------------------------------------------- shapes to paths */

const PRIMITIVES = new Set([
  'rect',
  'circle',
  'ellipse',
  'line',
  'polygon',
  'polyline',
])

/** The `d` of a path equivalent to a primitive shape. */
export function shapeToPathData(element: Element): string {
  const num = (name: string, fallback = 0) => {
    const value = parseFloat(element.getAttribute(name) ?? '')
    return Number.isFinite(value) ? value : fallback
  }
  switch (element.localName.toLowerCase()) {
    case 'rect': {
      const x = num('x')
      const y = num('y')
      const w = num('width')
      const h = num('height')
      const rx = Math.min(num('rx', num('ry')), w / 2)
      const ry = Math.min(num('ry', num('rx')), h / 2)
      if (!rx && !ry) return `M${x} ${y}H${x + w}V${y + h}H${x}Z`
      return (
        `M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}` +
        `V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}` +
        `H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}` +
        `V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`
      )
    }
    case 'circle': {
      const cx = num('cx')
      const cy = num('cy')
      const r = num('r')
      return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`
    }
    case 'ellipse': {
      const cx = num('cx')
      const cy = num('cy')
      const rx = num('rx')
      const ry = num('ry')
      return `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`
    }
    case 'line':
      return `M${num('x1')} ${num('y1')}L${num('x2')} ${num('y2')}`
    case 'polygon':
    case 'polyline': {
      const values = (element.getAttribute('points') ?? '')
        .trim()
        .split(/[\s,]+/)
        .filter(Boolean)
      const pairs: string[] = []
      for (let i = 0; i + 1 < values.length; i += 2)
        pairs.push(`${values[i]} ${values[i + 1]}`)
      if (!pairs.length) return ''
      const close = element.localName.toLowerCase() === 'polygon' ? 'Z' : ''
      return `M${pairs.join('L')}${close}`
    }
    case 'path':
      return element.getAttribute('d') ?? ''
    default:
      return ''
  }
}

/* ----------------------------------------------------------- conversions */

export type Converted =
  | { ok: true; code: string; warnings?: string[] }
  | { ok: false; error: SvgError; detail?: string }

const camel = (name: string) =>
  name.replace(/[-:]([a-z])/g, (_, letter: string) => letter.toUpperCase())

/** A JSX attribute value: plain quotes when safe, an expression otherwise. */
const jsxValue = (value: string) =>
  /["{}\\\n]/.test(value) ? `{${JSON.stringify(value)}}` : `"${value}"`

function attributesToJsx(element: Element, indent: string): string {
  const parts: string[] = []
  for (const attribute of Array.from(element.attributes)) {
    const { name, value } = attribute
    if (name === 'class') {
      parts.push(`className=${jsxValue(value)}`)
    } else if (name === 'style') {
      const object = value
        .split(';')
        .map((rule) => rule.trim())
        .filter((rule) => rule.includes(':'))
        .map((rule) => {
          const [property = '', ...rest] = rule.split(':')
          const key = property.trim().startsWith('--')
            ? JSON.stringify(property.trim())
            : camel(property.trim())
          return `${key}: ${JSON.stringify(rest.join(':').trim())}`
        })
        .join(', ')
      parts.push(`style={{ ${object} }}`)
    } else if (name === 'xmlns') {
      parts.push(`xmlns=${jsxValue(value)}`)
    } else if (name.startsWith('xmlns:')) {
      // React only needs the default namespace.
    } else if (name.startsWith('data-') || name.startsWith('aria-')) {
      parts.push(`${name}=${jsxValue(value)}`)
    } else {
      parts.push(`${camel(name)}=${jsxValue(value)}`)
    }
  }
  return parts.length ? ` ${parts.join(`\n${indent}  `)}` : ''
}

const TEXT_TAGS = new Set(['title', 'desc', 'text', 'tspan', 'style'])

function jsxText(text: string): string {
  return /[{}<>]/.test(text) ? `{${JSON.stringify(text)}}` : text
}

function elementToJsx(
  element: Element,
  depth: number,
  rename: (tag: string) => string = (tag) => tag,
): string {
  const indent = '  '.repeat(depth + 1)
  const tag = rename(element.nodeName)
  const attributes = attributesToJsx(element, indent)
  const children = Array.from(element.children)
  if (!children.length) {
    const text = (element.textContent ?? '').trim()
    if (text && TEXT_TAGS.has(element.localName.toLowerCase()))
      return `${indent}<${tag}${attributes}>${jsxText(text)}</${tag}>`
    return `${indent}<${tag}${attributes} />`
  }
  const inner = children
    .map((child) => elementToJsx(child, depth + 1, rename))
    .join('\n')
  return `${indent}<${tag}${attributes}>\n${inner}\n${indent}</${tag}>`
}

/** A valid component identifier from any text, e.g. a file name. */
export function toComponentName(value: string): string {
  const cleaned = value
    .replace(/[^a-zA-Z0-9]+(.)?/g, (_, next?: string) =>
      next ? next.toUpperCase() : '',
    )
    .replace(/^[0-9]+/, '')
  const name = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  return name || 'Icon'
}

export function toJsx(
  source: string,
  { name = 'Icon', typescript = false } = {},
): Converted {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const { root } = parsed
  const body = Array.from(root.children)
    .map((child) => elementToJsx(child, 2))
    .join('\n')
  const rootAttributes = attributesToJsx(root, '    ')
  const props = typescript
    ? '(props: React.SVGProps<SVGSVGElement>)'
    : '(props)'
  return {
    ok: true,
    code:
      (typescript ? 'import type * as React from "react";\n\n' : '') +
      `export default function ${name}${props} {\n` +
      `  return (\n` +
      `    <svg${rootAttributes}\n      {...props}>\n` +
      `${body}\n` +
      `    </svg>\n` +
      `  );\n` +
      `}\n`,
  }
}

export function toVue(source: string, { name = 'Icon' } = {}): Converted {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const markup = new XMLSerializer()
    .serializeToString(parsed.root)
    .replace(/>\s*</g, '>\n    <')
  return {
    ok: true,
    code:
      `<template>\n    ${markup}\n</template>\n\n` +
      `<script setup>\n// ${name}.vue - drop this file in and import it.\n</script>\n`,
  }
}

export function toReactNative(
  source: string,
  { name = 'Icon' } = {},
): Converted {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const { root } = parsed
  const used = new Set<string>()
  const rename = (tag: string) => {
    const component = tag.charAt(0).toUpperCase() + tag.slice(1)
    used.add(component)
    return component
  }
  const body = Array.from(root.children)
    .map((child) => elementToJsx(child, 2, rename))
    .join('\n')
  const rootAttributes = attributesToJsx(root, '    ')
  const imports = [...used].sort()
  return {
    ok: true,
    code:
      `import Svg${imports.length ? `, { ${imports.join(', ')} }` : ''} from "react-native-svg";\n\n` +
      `export default function ${name}(props) {\n` +
      `  return (\n` +
      `    <Svg${rootAttributes}\n      {...props}>\n` +
      `${body}\n` +
      `    </Svg>\n` +
      `  );\n` +
      `}\n`,
  }
}

export function toFlutter(source: string, { name = 'Icon' } = {}): Converted {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const markup = new XMLSerializer().serializeToString(parsed.root)
  const escaped = markup
    .replace(/\\/g, '\\\\')
    .replace(/\$/g, '\\$')
    .replace(/'''/g, "\\'\\'\\'")
  return {
    ok: true,
    code:
      `import 'package:flutter/widgets.dart';\n` +
      `import 'package:flutter_svg/flutter_svg.dart';\n\n` +
      `class ${name} extends StatelessWidget {\n` +
      `  const ${name}({super.key, this.size = 24, this.color});\n\n` +
      `  final double size;\n  final Color? color;\n\n` +
      `  static const String _svg = '''\n${escaped}\n''';\n\n` +
      `  @override\n` +
      `  Widget build(BuildContext context) {\n` +
      `    return SvgPicture.string(\n` +
      `      _svg,\n      width: size,\n      height: size,\n` +
      `      colorFilter: color == null ? null : ColorFilter.mode(color!, BlendMode.srcIn),\n` +
      `    );\n  }\n}\n`,
  }
}

export type AndroidWarning =
  | { key: 'unsupported'; tag: string }
  | { key: 'gradient' }
  | { key: 'groupTransform' }

/**
 * Android VectorDrawable. It only draws paths, so primitives are converted;
 * what it cannot carry is reported as a warning rather than dropped silently.
 */
export function toAndroidVector(
  source: string,
  { size = 24 } = {},
): Converted & { androidWarnings?: AndroidWarning[] } {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const { root } = parsed
  const viewBox = (root.getAttribute('viewBox') ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  const width = Number.isFinite(viewBox[2])
    ? viewBox[2]!
    : parseFloat(root.getAttribute('width') ?? '') || size
  const height = Number.isFinite(viewBox[3])
    ? viewBox[3]!
    : parseFloat(root.getAttribute('height') ?? '') || size

  const warnings = new Map<string, AndroidWarning>()
  const paths: string[] = []
  const inherited = (element: Element, name: string, fallback: string) => {
    let current: Element | null = element
    while (current) {
      const value = current.getAttribute(name)
      if (value) return value
      if (current === root) break
      current = current.parentElement
    }
    return fallback
  }

  const walk = (element: Element) => {
    for (const child of Array.from(element.children)) {
      const tag = child.localName.toLowerCase()
      if (['text', 'tspan', 'image', 'filter', 'mask', 'use'].includes(tag)) {
        warnings.set(`u:${tag}`, { key: 'unsupported', tag })
        continue
      }
      if (tag === 'lineargradient' || tag === 'radialgradient') {
        warnings.set('g', { key: 'gradient' })
        continue
      }
      if (tag === 'g') {
        if (child.getAttribute('transform'))
          warnings.set('t', { key: 'groupTransform' })
        walk(child)
        continue
      }
      if (!PRIMITIVES.has(tag) && tag !== 'path') continue
      const d = shapeToPathData(child)
      if (!d) continue
      const fill = inherited(child, 'fill', '#000000')
      const stroke = inherited(child, 'stroke', '')
      const strokeWidth = inherited(child, 'stroke-width', '')
      const opacity =
        child.getAttribute('fill-opacity') ?? child.getAttribute('opacity')
      const attributes = [`android:pathData="${d}"`]
      attributes.push(
        `android:fillColor="${fill === 'none' ? '#00000000' : fill}"`,
      )
      if (opacity) attributes.push(`android:fillAlpha="${opacity}"`)
      if (stroke && stroke !== 'none') {
        attributes.push(`android:strokeColor="${stroke}"`)
        if (strokeWidth) attributes.push(`android:strokeWidth="${strokeWidth}"`)
        const cap = inherited(child, 'stroke-linecap', '')
        const join = inherited(child, 'stroke-linejoin', '')
        if (cap) attributes.push(`android:strokeLineCap="${cap}"`)
        if (join) attributes.push(`android:strokeLineJoin="${join}"`)
      }
      paths.push(`    <path\n        ${attributes.join('\n        ')} />`)
    }
  }
  walk(root)

  return {
    ok: true,
    code:
      `<vector xmlns:android="http://schemas.android.com/apk/res/android"\n` +
      `    android:width="${size}dp"\n` +
      `    android:height="${size}dp"\n` +
      `    android:viewportWidth="${width}"\n` +
      `    android:viewportHeight="${height}">\n` +
      `${paths.join('\n')}\n` +
      `</vector>\n`,
    androidWarnings: [...warnings.values()],
  }
}

/** A URL-encoded data URI (smaller than base64 for markup). */
export function toDataUri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg).replace(/'/g, '%27')}`
}

export function toCssBackground(svg: string): string {
  return (
    `.icon {\n` +
    `  background-image: url("${toDataUri(svg)}");\n` +
    `  background-repeat: no-repeat;\n` +
    `  background-position: center;\n` +
    `  background-size: contain;\n` +
    `}\n`
  )
}

/** Every primitive rewritten as a path, for hand-editing nodes. */
export function toPathsOnly(
  source: string,
  { precision = 2 } = {},
): Converted & { converted?: number } {
  const parsed = parseSvg(source)
  if (!parsed.ok) return parsed
  const { doc, root } = parsed
  let converted = 0
  const geometry = new Set([
    'x',
    'y',
    'width',
    'height',
    'cx',
    'cy',
    'r',
    'rx',
    'ry',
    'x1',
    'y1',
    'x2',
    'y2',
    'points',
  ])
  const walk = (element: Element) => {
    for (const child of Array.from(element.children)) {
      const tag = child.localName.toLowerCase()
      if (PRIMITIVES.has(tag)) {
        const d = shapeToPathData(child)
        if (!d) continue
        const path = doc.createElementNS(child.namespaceURI ?? SVG_NS, 'path')
        for (const attribute of Array.from(child.attributes))
          if (!geometry.has(attribute.name))
            path.setAttribute(attribute.name, attribute.value)
        path.setAttribute('d', tidyPathData(d, precision))
        child.replaceWith(path)
        converted++
        continue
      }
      walk(child)
    }
  }
  walk(root)
  return {
    ok: true,
    code: new XMLSerializer().serializeToString(root).replace(/>\s+</g, '><'),
    converted,
  }
}

/* ----------------------------------------------------------- rasterising */

/** Width ÷ height of the drawing, from the viewBox or the width/height. */
export function svgAspect(
  viewBox: string | null,
  width: string | null,
  height: string | null,
): number {
  const box = (viewBox ?? '')
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  if (box.length === 4 && box[2]! > 0 && box[3]! > 0) return box[2]! / box[3]!
  const w = parseFloat(width ?? '')
  const h = parseFloat(height ?? '')
  if (w > 0 && h > 0 && !/%/.test(`${width}${height}`)) return w / h
  return 1
}

/**
 * The (already sanitised) SVG with explicit pixel dimensions, so it decodes
 * at exactly that size inside an <img>.
 */
export function sizedSvg(
  svg: string,
  width: number,
): { svg: string; width: number; height: number } | null {
  const parsed = parseSvg(svg)
  if (!parsed.ok) return null
  const { root } = parsed
  const aspect = svgAspect(
    root.getAttribute('viewBox'),
    root.getAttribute('width'),
    root.getAttribute('height'),
  )
  if (!root.getAttribute('viewBox')) {
    const w = parseFloat(root.getAttribute('width') ?? '')
    const h = parseFloat(root.getAttribute('height') ?? '')
    if (w > 0 && h > 0) root.setAttribute('viewBox', `0 0 ${w} ${h}`)
  }
  const height = Math.max(1, Math.round(width / aspect))
  root.setAttribute('width', String(width))
  root.setAttribute('height', String(height))
  return {
    svg: new XMLSerializer().serializeToString(root),
    width,
    height,
  }
}
