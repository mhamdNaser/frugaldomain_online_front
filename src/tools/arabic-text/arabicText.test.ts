import { describe, expect, test } from 'vitest'
import {
  activePreset,
  analyseArabic,
  ARABIC_SAMPLE,
  findInvisible,
  normaliseArabic,
  presetOptions,
  revealInvisible,
  toggleOption,
} from './arabicText.ts'

describe('normaliseArabic', () => {
  test('each operation does one thing', () => {
    const run = (text: string, id: Parameters<typeof toggleOption>[1]) =>
      normaliseArabic(text, { [id]: true }).text
    expect(run('مُحَمَّدٌ', 'removeDiacritics')).toBe('محمد')
    expect(run('جمـــيل', 'removeTatweel')).toBe('جميل')
    expect(run('a\u200Fb\u200Bc\uFEFF', 'removeInvisible')).toBe('abc')
    expect(run('أحمد إسلام آمن ٱلله', 'unifyAlef')).toBe('احمد اسلام امن الله')
    expect(run('على', 'unifyYaa')).toBe('علي')
    expect(run('مدرسة', 'unifyTaaMarbuta')).toBe('مدرسه')
    expect(run('مؤمن قائم', 'unifyHamza')).toBe('مءمن قاءم')
    expect(run('٢٠٢٦ و۴۵', 'arabicToLatinDigits')).toBe('2026 و45')
    expect(run('2026', 'latinToArabicDigits')).toBe('٢٠٢٦')
    expect(run('نعم، لا؛ لماذا؟ ٥٠٪', 'arabicToLatinPunctuation')).toBe(
      'نعم, لا; لماذا? ٥٠%',
    )
    expect(run('a, b; c?', 'latinToArabicPunctuation')).toBe('a، b؛ c؟')
    expect(run('a   b\t\tc', 'collapseWhitespace')).toBe('a b c')
    expect(run('  a  \n b ', 'trimLines')).toBe('a\nb')
    expect(run('a\n\n \nb', 'dropEmptyLines')).toBe('a\nb')
    expect(run('a\nb\n a\n\n\nb', 'dedupeLines')).toBe('a\nb\n\n')
  })

  test('reports only the operations that changed something, with removed characters', () => {
    const { changes } = normaliseArabic('مُحَمَّد', {
      removeDiacritics: true,
      removeTatweel: true,
    })
    expect(changes).toEqual([{ id: 'removeDiacritics', delta: 4 }])
  })

  test('the training preset on the sample removes the duplicate and the hidden mark', () => {
    const { text } = normaliseArabic(ARABIC_SAMPLE, presetOptions('training'))
    expect(text.split('\n')).toHaveLength(3)
    expect(findInvisible(text)).toEqual([])
    expect(text).toContain('في عام 2026')
  })
})

describe('options and presets', () => {
  test('opposite conversions switch each other off', () => {
    const on = toggleOption(
      { arabicToLatinDigits: true },
      'latinToArabicDigits',
    )
    expect(on).toMatchObject({
      latinToArabicDigits: true,
      arabicToLatinDigits: false,
    })
  })
  test('active preset is detected exactly', () => {
    expect(activePreset(presetOptions('search'))).toBe('search')
    expect(activePreset({})).toBe('none')
    expect(activePreset({ trimLines: true })).toBeNull()
  })
})

describe('analysis and invisible characters', () => {
  test('counts', () => {
    const s = analyseArabic('مَرحبا Hello ١٢\nمَرحبا Hello ١٢\u200F')
    expect(s.lines).toBe(2)
    expect(s.uniqueLines).toBe(2)
    expect(s.diacritics).toBe(2)
    expect(s.invisible).toBe(1)
    expect(s.arabicIndicDigits).toBe(4)
    expect(s.arabicShare).toBe(50)
  })
  test('find and reveal', () => {
    expect(findInvisible('a\u200F\u200Fb\u200B')).toEqual([
      { code: 'U+200F', name: 'rlm', count: 2 },
      { code: 'U+200B', name: 'zwsp', count: 1 },
    ])
    expect(revealInvisible('a\u2063b')).toBe('a[U+2063]b')
    expect(findInvisible('\u2063')[0]!.name).toBe('format')
  })
})
