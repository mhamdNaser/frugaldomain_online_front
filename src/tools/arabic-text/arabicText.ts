/**
 * Arabic text preparation for search indexes and training sets.
 *
 * Every operation is a separate switch, because "normalise Arabic" is not one
 * decision: unifying ta marbuta is right for search and wrong for
 * generation, removing diacritics is right for prose and wrong for Qur'anic
 * text or poetry. normaliseArabic reports which operations changed the text.
 *
 * Character classes are built from code points rather than literals: half of
 * them are invisible, and a source file full of characters nobody can see is
 * exactly the problem this module exists to fix.
 */

const ch = (code: number) => String.fromCharCode(code)
const span = (from: number, to: number) => `${ch(from)}-${ch(to)}`
const set = (...codes: number[]) => codes.map(ch).join('')

/* Combining marks: fathatan..wavy hamza below, superscript alef, Qur'anic marks. */
const DIACRITICS = new RegExp(
  `[${span(0x064b, 0x065f)}${ch(0x0670)}${span(0x06d6, 0x06ed)}]`,
  'g',
)
const TATWEEL = new RegExp(ch(0x0640), 'g')

/* Zero-width and directional controls that survive copy-paste. */
const INVISIBLE_CLASS = `${span(0x200b, 0x200f)}${span(0x202a, 0x202e)}${span(0x2060, 0x2064)}${span(0x206a, 0x206f)}${ch(0xfeff)}`
const INVISIBLE = new RegExp(`[${INVISIBLE_CLASS}]`, 'g')
const IS_INVISIBLE = new RegExp(`[${INVISIBLE_CLASS}]`)

const ARABIC_LETTER = new RegExp(
  `[${span(0x0621, 0x064a)}${span(0x066e, 0x06d3)}${span(0x06fa, 0x06ff)}]`,
)
const LATIN_LETTER = /\p{Script=Latin}/u
const ARABIC_INDIC = new RegExp(
  `[${span(0x0660, 0x0669)}${span(0x06f0, 0x06f9)}]`,
  'g',
)
const ANY_DIGIT = new RegExp(
  `[0-9${span(0x0660, 0x0669)}${span(0x06f0, 0x06f9)}]`,
)

const ARABIC_PUNCTUATION = new RegExp(
  `[${set(0x060c, 0x061b, 0x061f, 0x066a, 0x066b, 0x066c, 0x066d, 0x06d4)}]`,
  'g',
)
const ARABIC_TO_LATIN_PUNCT: Record<string, string> = {
  [ch(0x060c)]: ',',
  [ch(0x061b)]: ';',
  [ch(0x061f)]: '?',
  [ch(0x066a)]: '%',
  [ch(0x066b)]: '.',
  [ch(0x066c)]: ',',
  [ch(0x066d)]: '*',
  [ch(0x06d4)]: '.',
}
const LATIN_TO_ARABIC_PUNCT: Record<string, string> = {
  ',': ch(0x060c),
  ';': ch(0x061b),
  '?': ch(0x061f),
}

const ALEF = ch(0x0627)
const ALEF_VARIANTS = new RegExp(
  `[${set(0x0623, 0x0625, 0x0622, 0x0671)}]`,
  'g',
)
const ALEF_MAQSURA = new RegExp(ch(0x0649), 'g')
const YAA = ch(0x064a)
const TAA_MARBUTA = new RegExp(ch(0x0629), 'g')
const HAA = ch(0x0647)
const HAMZA_CARRIERS = new RegExp(`[${set(0x0624, 0x0626)}]`, 'g')
const HAMZA = ch(0x0621)
const REPEATED_SPACE = new RegExp(`[ \t${ch(0x00a0)}]{2,}`, 'g')

export type Group =
  'clean' | 'normalise' | 'numbers' | 'punctuation' | 'whitespace'

export type OperationId =
  | 'removeInvisible'
  | 'removeTatweel'
  | 'removeDiacritics'
  | 'unifyAlef'
  | 'unifyYaa'
  | 'unifyTaaMarbuta'
  | 'unifyHamza'
  | 'arabicToLatinDigits'
  | 'latinToArabicDigits'
  | 'arabicToLatinPunctuation'
  | 'latinToArabicPunctuation'
  | 'collapseWhitespace'
  | 'trimLines'
  | 'dropEmptyLines'
  | 'dedupeLines'

export type Options = Partial<Record<OperationId, boolean>>

const lines = (fn: (all: string[]) => string[]) => (value: string) =>
  fn(value.split('\n')).join('\n')

/** Every operation, in the order they are applied. */
export const OPERATIONS: readonly {
  id: OperationId
  group: Group
  run: (value: string) => string
}[] = [
  {
    id: 'removeInvisible',
    group: 'clean',
    run: (v) => v.replace(INVISIBLE, ''),
  },
  { id: 'removeTatweel', group: 'clean', run: (v) => v.replace(TATWEEL, '') },
  {
    id: 'removeDiacritics',
    group: 'clean',
    run: (v) => v.replace(DIACRITICS, ''),
  },
  {
    id: 'unifyAlef',
    group: 'normalise',
    run: (v) => v.replace(ALEF_VARIANTS, ALEF),
  },
  {
    id: 'unifyYaa',
    group: 'normalise',
    run: (v) => v.replace(ALEF_MAQSURA, YAA),
  },
  {
    id: 'unifyTaaMarbuta',
    group: 'normalise',
    run: (v) => v.replace(TAA_MARBUTA, HAA),
  },
  {
    id: 'unifyHamza',
    group: 'normalise',
    run: (v) => v.replace(HAMZA_CARRIERS, HAMZA),
  },
  {
    id: 'arabicToLatinDigits',
    group: 'numbers',
    run: (v) =>
      v.replace(ARABIC_INDIC, (d) => {
        const code = d.charCodeAt(0)
        return String(code - (code >= 0x06f0 ? 0x06f0 : 0x0660))
      }),
  },
  {
    id: 'latinToArabicDigits',
    group: 'numbers',
    run: (v) => v.replace(/[0-9]/g, (d) => ch(0x0660 + Number(d))),
  },
  {
    id: 'arabicToLatinPunctuation',
    group: 'punctuation',
    run: (v) =>
      v.replace(ARABIC_PUNCTUATION, (m) => ARABIC_TO_LATIN_PUNCT[m] ?? m),
  },
  {
    id: 'latinToArabicPunctuation',
    group: 'punctuation',
    run: (v) => v.replace(/[,;?]/g, (m) => LATIN_TO_ARABIC_PUNCT[m] ?? m),
  },
  {
    id: 'collapseWhitespace',
    group: 'whitespace',
    run: (v) => v.replace(REPEATED_SPACE, ' '),
  },
  {
    id: 'trimLines',
    group: 'whitespace',
    run: lines((all) => all.map((l) => l.trim())),
  },
  {
    id: 'dropEmptyLines',
    group: 'whitespace',
    run: lines((all) => all.filter((l) => l.trim())),
  },
  {
    id: 'dedupeLines',
    group: 'whitespace',
    run: lines((all) => {
      const seen = new Set<string>()
      return all.filter((line) => {
        const key = line.trim()
        if (!key) return true
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
    }),
  },
]

export const GROUPS: readonly Group[] = [
  'clean',
  'normalise',
  'numbers',
  'punctuation',
  'whitespace',
]

/** Opposite conversions: turning one on turns the other off. */
export const CONFLICTS: Partial<Record<OperationId, OperationId>> = {
  arabicToLatinDigits: 'latinToArabicDigits',
  latinToArabicDigits: 'arabicToLatinDigits',
  arabicToLatinPunctuation: 'latinToArabicPunctuation',
  latinToArabicPunctuation: 'arabicToLatinPunctuation',
}

export function toggleOption(options: Options, id: OperationId): Options {
  const next = { ...options, [id]: !options[id] }
  const conflict = CONFLICTS[id]
  if (next[id] && conflict) next[conflict] = false
  return next
}

export type PresetId = 'search' | 'training' | 'display' | 'none'

export const PRESETS: Record<PresetId, readonly OperationId[]> = {
  search: [
    'removeInvisible',
    'removeTatweel',
    'removeDiacritics',
    'unifyAlef',
    'unifyYaa',
    'unifyTaaMarbuta',
    'unifyHamza',
    'arabicToLatinDigits',
    'collapseWhitespace',
    'trimLines',
  ],
  training: [
    'removeInvisible',
    'removeTatweel',
    'removeDiacritics',
    'unifyAlef',
    'unifyYaa',
    'arabicToLatinDigits',
    'collapseWhitespace',
    'trimLines',
    'dropEmptyLines',
    'dedupeLines',
  ],
  display: ['removeInvisible', 'collapseWhitespace', 'trimLines'],
  none: [],
}

export const presetOptions = (preset: PresetId): Options =>
  Object.fromEntries(PRESETS[preset].map((id) => [id, true]))

/** The preset whose operations are exactly the ones switched on, if any. */
export function activePreset(options: Options): PresetId | null {
  const on = OPERATIONS.filter((op) => options[op.id]).map((op) => op.id)
  for (const [id, ops] of Object.entries(PRESETS) as [
    PresetId,
    readonly OperationId[],
  ][])
    if (ops.length === on.length && ops.every((op) => options[op])) return id
  return null
}

const count = (text: string, pattern: RegExp) =>
  text.match(pattern)?.length ?? 0

export interface Analysis {
  characters: number
  words: number
  lines: number
  uniqueLines: number
  arabic: number
  latin: number
  digits: number
  /** Arabic letters as a percentage of all Arabic + Latin letters. */
  arabicShare: number
  diacritics: number
  tatweel: number
  invisible: number
  arabicIndicDigits: number
  arabicPunctuation: number
}

export function analyseArabic(text: string): Analysis {
  let arabic = 0
  let latin = 0
  let digits = 0
  for (const c of text) {
    if (ARABIC_LETTER.test(c)) arabic++
    else if (LATIN_LETTER.test(c)) latin++
    else if (ANY_DIGIT.test(c)) digits++
  }
  const letters = arabic + latin
  const all = text ? text.split('\n') : []
  return {
    characters: text.length,
    words: text.trim() ? text.trim().split(/\s+/).length : 0,
    lines: all.length,
    uniqueLines: new Set(all.map((l) => l.trim()).filter(Boolean)).size,
    arabic,
    latin,
    digits,
    arabicShare: letters ? Math.round((arabic / letters) * 100) : 0,
    diacritics: count(text, DIACRITICS),
    tatweel: count(text, TATWEEL),
    invisible: count(text, INVISIBLE),
    arabicIndicDigits: count(text, ARABIC_INDIC),
    arabicPunctuation: count(text, ARABIC_PUNCTUATION),
  }
}

export interface Change {
  id: OperationId
  /** Characters removed by this operation (0 for one-to-one replacements). */
  delta: number
}

export function normaliseArabic(
  text: string,
  options: Options,
): { text: string; changes: Change[] } {
  let output = text
  const changes: Change[] = []
  for (const op of OPERATIONS) {
    if (!options[op.id]) continue
    const before = output
    output = op.run(before)
    if (before !== output)
      changes.push({ id: op.id, delta: before.length - output.length })
  }
  return { text: output, changes }
}

/** Names for the invisible characters (others are "format character"). */
export const INVISIBLE_NAMES = {
  0x200b: 'zwsp',
  0x200c: 'zwnj',
  0x200d: 'zwj',
  0x200e: 'lrm',
  0x200f: 'rlm',
  0x202a: 'lre',
  0x202b: 'rle',
  0x202c: 'pdf',
  0x202d: 'lro',
  0x202e: 'rlo',
  0x2060: 'wj',
  0xfeff: 'bom',
} as const

export type InvisibleName =
  (typeof INVISIBLE_NAMES)[keyof typeof INVISIBLE_NAMES] | 'format'

export const codeLabel = (code: number) =>
  `U+${code.toString(16).toUpperCase().padStart(4, '0')}`

export function findInvisible(
  text: string,
): { code: string; name: InvisibleName; count: number }[] {
  const found = new Map<
    number,
    { code: string; name: InvisibleName; count: number }
  >()
  for (const c of text) {
    if (!IS_INVISIBLE.test(c)) continue
    const code = c.charCodeAt(0)
    const entry = found.get(code) ?? {
      code: codeLabel(code),
      name: INVISIBLE_NAMES[code as keyof typeof INVISIBLE_NAMES] ?? 'format',
      count: 0,
    }
    entry.count++
    found.set(code, entry)
  }
  return [...found.values()].sort((a, b) => b.count - a.count)
}

/** The text with every invisible character shown as [U+XXXX]. */
export const revealInvisible = (text: string) =>
  text.replace(INVISIBLE, (c) => `[${codeLabel(c.charCodeAt(0))}]`)

/**
 * Sample: a stretched word, diacritics, a hidden right-to-left mark,
 * Arabic-Indic digits, alef maqsura spellings and a duplicated line.
 */
export const ARABIC_SAMPLE = [
  `قـــال المُــبَرْمِجُ: ${ch(0x200f)}«إِنَّ الأَداةَ تُنَظِّفُ النَّصَّ قبل التدريب.»`,
  'أنشأنا ٣ نماذج فى عام ٢٠٢٦، وهى تعمل على أكثر من ١٢٠ ألف مثال.',
  'أنشأنا ٣ نماذج فى عام ٢٠٢٦، وهى تعمل على أكثر من ١٢٠ ألف مثال.',
  'The dataset mixes English and Arabic in the same file, which is normal.',
].join('\n')
