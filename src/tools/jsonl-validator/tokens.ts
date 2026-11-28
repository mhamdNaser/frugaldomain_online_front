/**
 * A local token estimate (no tokenizer shipped). Characters are bucketed by
 * script because tokenizers pack them very differently: Latin prose fits
 * about four characters in a token, Arabic far fewer, CJK about one.
 * Expect ±20% against any specific model's own counter.
 *
 * Shared by the JSONL validator, the prompt library and the Arabic toolkit.
 */

/** Characters per token, by script. */
const DENSITY = {
  latin: 3.9,
  arabic: 2.4,
  cjk: 1.1,
  digits: 3.2,
  punctuation: 2.6,
  whitespace: 8,
  other: 3,
} as const

const PUNCT = /[\p{P}\p{S}]/u
const SHORT_WORD = /\b\w{1,3}\b/g
const CODE_MARKERS =
  /[{}();=<>[\]]|=>|::|\bfunction\b|\bconst\b|\bdef\b|\bimport\b|\bclass\b/

function bucket(code: number, ch: string): keyof typeof DENSITY {
  if (
    code === 32 ||
    code === 9 ||
    code === 10 ||
    code === 13 ||
    code === 0xa0 ||
    (code >= 0x2000 && code <= 0x200a)
  )
    return 'whitespace'
  if (
    (code >= 0x0600 && code <= 0x06ff) ||
    (code >= 0x0750 && code <= 0x077f) ||
    (code >= 0x08a0 && code <= 0x08ff) ||
    (code >= 0xfb50 && code <= 0xfdff) ||
    (code >= 0xfe70 && code <= 0xfefc)
  )
    return 'arabic'
  if (
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0x3400 && code <= 0x4dbf) ||
    (code >= 0x3040 && code <= 0x30ff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0x20000 && code <= 0x2ffff)
  )
    return 'cjk'
  if (
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122) ||
    (code >= 0xc0 && code <= 0x24f && code !== 0xd7 && code !== 0xf7) ||
    (code >= 0x1e00 && code <= 0x1eff)
  )
    return 'latin'
  if (code >= 48 && code <= 57) return 'digits'
  if (code < 128 || PUNCT.test(ch)) return 'punctuation'
  return 'other'
}

/** Estimated token count for `text` (0 for blank text, otherwise ≥ 1). */
export function estimateTokens(text: string): number {
  if (!text.trim()) return 0
  let tokens = 0
  for (const ch of text) {
    tokens += 1 / DENSITY[bucket(ch.codePointAt(0)!, ch)]
  }
  tokens += (text.match(SHORT_WORD)?.length ?? 0) * 0.15
  if (CODE_MARKERS.test(text)) tokens *= 1.08
  return Math.max(1, Math.round(tokens))
}

/** Locale-aware integer formatting with Western digits in both languages. */
export const formatNumber = (n: number, locale: string): string =>
  n.toLocaleString(locale === 'ar' ? 'ar-u-nu-latn' : 'en-US')
