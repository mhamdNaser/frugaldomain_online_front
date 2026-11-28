/**
 * A local token estimate. There is no tokenizer here on purpose: a BPE
 * vocabulary would add megabytes and would still be the wrong one for
 * whichever model the visitor uses, since every provider tokenises
 * differently.
 *
 * Method: characters are bucketed by script, because tokenisers behave very
 * differently across them. Latin prose packs three to four characters into a
 * token; Arabic is far less efficient in most BPE vocabularies (words break
 * into several pieces, diacritics often cost a token each); CJK runs close to
 * one token per character. Code costs a little more because punctuation and
 * indentation break runs up.
 */

export type Bucket =
  'latin' | 'arabic' | 'cjk' | 'digits' | 'punctuation' | 'whitespace' | 'other'

/** Characters per token, by script. Higher means more efficient packing. */
const DENSITY: Record<Bucket, number> = {
  latin: 3.9,
  arabic: 2.4,
  cjk: 1.1,
  digits: 3.2,
  punctuation: 2.6,
  whitespace: 8.0,
  other: 3.0,
}

const ARABIC = /\p{Script=Arabic}/u
const CJK =
  /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}/u
const LATIN = /\p{Script=Latin}/u
const DIGIT = /[0-9]/
const WHITESPACE = /\s/
const PUNCT = /[\p{P}\p{S}]/u

/** Code pays for punctuation and indentation; prose does not. */
const CODE_MARKERS =
  /[{}();=<>[\]]|=>|::|\bfunction\b|\bconst\b|\bdef\b|\bimport\b|\bclass\b/

export type Script = 'latin' | 'arabic' | 'cjk' | 'digits'

export interface Analysis {
  characters: number
  words: number
  lines: number
  counts: Record<Bucket, number>
  looksLikeCode: boolean
  script: Script
  tokens: number
  low: number
  high: number
}

export function analyseText(text: string): Analysis {
  const counts: Record<Bucket, number> = {
    latin: 0,
    arabic: 0,
    cjk: 0,
    digits: 0,
    punctuation: 0,
    whitespace: 0,
    other: 0,
  }

  for (const ch of text) {
    if (WHITESPACE.test(ch)) counts.whitespace++
    else if (ARABIC.test(ch)) counts.arabic++
    else if (CJK.test(ch)) counts.cjk++
    else if (LATIN.test(ch)) counts.latin++
    else if (DIGIT.test(ch)) counts.digits++
    else if (PUNCT.test(ch)) counts.punctuation++
    else counts.other++
  }

  const trimmed = text.trim()
  const characters = text.length
  const words = trimmed ? trimmed.split(/\s+/).length : 0
  const lines = text ? text.split('\n').length : 0

  let tokens = 0
  for (const bucket of Object.keys(counts) as Bucket[])
    tokens += counts[bucket] / DENSITY[bucket]

  // Very short words cost more than their characters suggest.
  const shortWords = (text.match(/\b\w{1,3}\b/g) ?? []).length
  tokens += shortWords * 0.15

  const looksLikeCode = CODE_MARKERS.test(text)
  if (looksLikeCode) tokens *= 1.08

  const scripts: Script[] = ['latin', 'arabic', 'cjk', 'digits']
  let script: Script = 'latin'
  let best = 0
  for (const s of scripts)
    if (counts[s] > best) {
      best = counts[s]
      script = s
    }

  return {
    characters,
    words,
    lines,
    counts,
    looksLikeCode,
    script,
    tokens: Math.max(trimmed ? 1 : 0, Math.round(tokens)),
    // Honest bounds rather than a single confident number.
    low: Math.round(tokens * 0.82),
    high: Math.round(tokens * 1.22),
  }
}

const numberFormat = new Intl.NumberFormat('en-US')

/** Latin digits in both locales, so server and client render the same text. */
export const formatNumber = (value: number): string =>
  numberFormat.format(Number.isFinite(value) ? value : 0)
