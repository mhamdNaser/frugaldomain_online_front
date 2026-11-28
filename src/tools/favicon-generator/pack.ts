/** What the icon pack contains, and the text files that go with it. */

export type OutputNote =
  | 'noteIco'
  | 'note16'
  | 'note32'
  | 'note48'
  | 'noteApple'
  | 'note192'
  | 'note512'
  | 'noteMaskable'

export interface IconOutput {
  name: string
  size: number
  kind: 'ico' | 'png'
  /** Always filled (iOS turns transparency black; maskable must be full-bleed). */
  opaque?: boolean
  maskable?: boolean
  note: OutputNote
}

export const ICO_SIZES = [16, 32, 48] as const

export const OUTPUTS: readonly IconOutput[] = [
  { name: 'favicon.ico', size: 48, kind: 'ico', note: 'noteIco' },
  { name: 'favicon-16x16.png', size: 16, kind: 'png', note: 'note16' },
  { name: 'favicon-32x32.png', size: 32, kind: 'png', note: 'note32' },
  { name: 'favicon-48x48.png', size: 48, kind: 'png', note: 'note48' },
  {
    name: 'apple-touch-icon.png',
    size: 180,
    kind: 'png',
    opaque: true,
    note: 'noteApple',
  },
  { name: 'icon-192.png', size: 192, kind: 'png', note: 'note192' },
  { name: 'icon-512.png', size: 512, kind: 'png', note: 'note512' },
  {
    name: 'icon-maskable-512.png',
    size: 512,
    kind: 'png',
    opaque: true,
    maskable: true,
    note: 'noteMaskable',
  },
]

export const DEFAULT_FILL = '#ffffff'

const HEX = /^#[0-9a-f]{6}$/i
export const isHex = (value: string) => HEX.test(value)

/** The fill an output actually gets for the chosen background. */
export function fillFor(
  output: Pick<IconOutput, 'opaque'>,
  background: string,
) {
  if (background === 'transparent') return output.opaque ? DEFAULT_FILL : null
  return background
}

export function buildManifest({
  name,
  shortName,
  themeColor,
  background,
}: {
  name: string
  shortName: string
  themeColor: string
  background: string
}): string {
  const appName = name.trim() || 'My site'
  return JSON.stringify(
    {
      name: appName,
      short_name: shortName.trim() || appName,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        {
          src: '/icon-maskable-512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'maskable',
        },
      ],
      theme_color: isHex(themeColor) ? themeColor : DEFAULT_FILL,
      background_color: isHex(background) ? background : DEFAULT_FILL,
      display: 'standalone',
      start_url: '/',
    },
    null,
    2,
  )
}

export function buildSnippet(themeColor: string): string {
  const theme = isHex(themeColor) ? themeColor : DEFAULT_FILL
  return `<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="${theme}">`
}

export function buildReadme(): string {
  return (
    'Put every file in this folder in the root of your site, then paste the\n' +
    'contents of head-snippet.html into the <head> of your pages.\n\n' +
    OUTPUTS.map((o) => `${o.name} - ${o.size}x${o.size}`).join('\n') +
    '\nsite.webmanifest - the web app manifest referenced by the snippet\n'
  )
}
