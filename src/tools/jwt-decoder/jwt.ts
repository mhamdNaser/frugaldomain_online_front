/**
 * JWT decoding and signature verification with the Web Crypto API.
 * Nothing here talks to the network: the token and the key stay in the tab.
 *
 * Decoding is pure. Anything that depends on the clock takes `now` as an
 * argument so the page can compute it after hydration.
 */

export const MAX_TOKEN_CHARS = 100_000
export const MAX_KEY_CHARS = 20_000

export type JsonObject = Record<string, unknown>

export type DecodeError =
  'empty' | 'tooLong' | 'parts' | 'jwe' | 'header' | 'payload' | 'signature'

export type Decoded =
  | {
      ok: true
      header: JsonObject
      payload: JsonObject
      /** The three raw segments. */
      parts: [string, string, string]
      alg: string
    }
  | { ok: false; error: DecodeError; count?: number }

const B64URL = /^[A-Za-z0-9_-]*={0,2}$/

export function base64UrlToBytes(segment: string): Uint8Array {
  if (!B64URL.test(segment)) throw new Error('not base64url')
  const s = segment.replace(/=+$/, '').replace(/-/g, '+').replace(/_/g, '/')
  if (s.length % 4 === 1) throw new Error('bad length')
  const binary = atob(s + '='.repeat((4 - (s.length % 4)) % 4))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

function decodeJsonSegment(segment: string): JsonObject | null {
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(
      base64UrlToBytes(segment),
    )
    const value: unknown = JSON.parse(text)
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? (value as JsonObject)
      : null
  } catch {
    return null
  }
}

/** Splits and decodes a token. Never throws. */
export function decodeJwt(input: string): Decoded {
  if (input.length > MAX_TOKEN_CHARS) return { ok: false, error: 'tooLong' }
  const raw = input
    .trim()
    .replace(/^Bearer\s+/i, '')
    .replace(/\s+/g, '')
  if (!raw) return { ok: false, error: 'empty' }
  const parts = raw.split('.')
  if (parts.length === 5) return { ok: false, error: 'jwe' }
  if (parts.length !== 3)
    return { ok: false, error: 'parts', count: parts.length }
  const [h, p, s] = parts as [string, string, string]
  const header = decodeJsonSegment(h)
  if (!header) return { ok: false, error: 'header' }
  const payload = decodeJsonSegment(p)
  if (!payload) return { ok: false, error: 'payload' }
  if (!B64URL.test(s)) return { ok: false, error: 'signature' }
  const alg = typeof header.alg === 'string' ? header.alg : ''
  return { ok: true, header, payload, parts: [h, p, s], alg }
}

/* ---------------------------------------------------------------- notes */

export type NoteCode =
  | 'algNone'
  | 'algMissing'
  | 'algUnusual'
  | 'expired'
  | 'notYet'
  | 'issuedInFuture'
  | 'noExp'

export interface Note {
  level: 'bad' | 'warn'
  code: NoteCode
}

const KNOWN_ALG = /^(HS|RS|PS|ES)(256|384|512)$/

/** Notes that do not depend on the clock. */
export function staticNotes(d: Extract<Decoded, { ok: true }>): Note[] {
  const notes: Note[] = []
  if (d.alg.toLowerCase() === 'none')
    notes.push({ level: 'bad', code: 'algNone' })
  else if (!d.alg) notes.push({ level: 'bad', code: 'algMissing' })
  else if (!KNOWN_ALG.test(d.alg))
    notes.push({ level: 'warn', code: 'algUnusual' })
  if (d.payload.exp === undefined) notes.push({ level: 'warn', code: 'noExp' })
  return notes
}

/** Clock-dependent notes; `now` is in seconds. */
export function timeNotes(payload: JsonObject, now: number): Note[] {
  const notes: Note[] = []
  const num = (v: unknown) =>
    typeof v === 'number' && Number.isFinite(v) ? v : null
  const exp = num(payload.exp)
  const nbf = num(payload.nbf)
  const iat = num(payload.iat)
  if (exp !== null && exp <= now) notes.push({ level: 'bad', code: 'expired' })
  if (nbf !== null && nbf > now) notes.push({ level: 'bad', code: 'notYet' })
  // A minute of slack for clock skew between servers.
  if (iat !== null && iat > now + 60)
    notes.push({ level: 'warn', code: 'issuedInFuture' })
  return notes
}

export const TIME_CLAIMS = new Set([
  'exp',
  'nbf',
  'iat',
  'auth_time',
  'updated_at',
])

export type RelativeUnit =
  'year' | 'month' | 'day' | 'hour' | 'minute' | 'second'

/** Largest whole unit for a difference in seconds (for Intl.RelativeTimeFormat). */
export function relativeParts(deltaSeconds: number): [number, RelativeUnit] {
  const units: [RelativeUnit, number][] = [
    ['year', 31_536_000],
    ['month', 2_592_000],
    ['day', 86_400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [unit, size] of units)
    if (Math.abs(deltaSeconds) >= size)
      return [Math.round(deltaSeconds / size), unit]
  return [Math.round(deltaSeconds), 'second']
}

/* --------------------------------------------------------- verification */

export type VerifyResult =
  | { state: 'idle'; code: 'needSecret' | 'needKey' }
  | { state: 'valid'; code: 'validSecret' | 'validKey' }
  | { state: 'invalid'; code: 'invalidSecret' | 'invalidKey' }
  | { state: 'none'; code: 'algNone' }
  | { state: 'unsupported'; code: 'unsupportedAlg' }
  | {
      state: 'error'
      code:
        | 'privateKey'
        | 'certificate'
        | 'pkcs1'
        | 'badPem'
        | 'badJwk'
        | 'jwkNoMatch'
        | 'keyType'
        | 'badSecret'
        | 'keyTooLong'
        | 'cryptoFailed'
    }

type ErrorCode = Extract<VerifyResult, { state: 'error' }>['code']

class KeyError extends Error {
  code: ErrorCode
  constructor(code: ErrorCode) {
    super(code)
    this.code = code
  }
}

const HASH = { '256': 'SHA-256', '384': 'SHA-384', '512': 'SHA-512' } as const
const CURVE = { '256': 'P-256', '384': 'P-384', '512': 'P-521' } as const

type Bits = keyof typeof HASH
type Family = 'HS' | 'RS' | 'PS' | 'ES'

export function parseAlg(alg: string): { family: Family; bits: Bits } | null {
  const m = KNOWN_ALG.exec(alg)
  return m ? { family: m[1] as Family, bits: m[2] as Bits } : null
}

function base64ToBytes(text: string): Uint8Array {
  const s = text.replace(/\s+/g, '')
  if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(s)) throw new Error('not base64')
  return base64UrlToBytes(s.replace(/\+/g, '-').replace(/\//g, '_'))
}

const keyParams = (family: Family, bits: Bits) => {
  const hash = HASH[bits]
  if (family === 'RS') return { name: 'RSASSA-PKCS1-v1_5', hash }
  if (family === 'PS') return { name: 'RSA-PSS', hash }
  return { name: 'ECDSA', namedCurve: CURVE[bits] }
}

/** Picks a public JWK (or one from a JWKS) and keeps only the public members. */
function publicJwk(
  text: string,
  family: Family,
  bits: Bits,
  kid: unknown,
): JsonWebKey {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    throw new KeyError('badJwk')
  }
  if (value === null || typeof value !== 'object') throw new KeyError('badJwk')
  let jwk = value as Record<string, unknown>
  if (Array.isArray(jwk.keys)) {
    const keys = jwk.keys.filter(
      (k): k is Record<string, unknown> => k !== null && typeof k === 'object',
    )
    const byKid = keys.find((k) => kid !== undefined && k.kid === kid)
    const wantKty = family === 'ES' ? 'EC' : 'RSA'
    const candidates = keys.filter((k) => k.kty === wantKty)
    const picked =
      byKid ?? (candidates.length === 1 ? candidates[0] : undefined)
    if (!picked) throw new KeyError('jwkNoMatch')
    jwk = picked
  }
  if (typeof jwk.d === 'string') throw new KeyError('privateKey')
  if (family === 'ES') {
    if (jwk.kty !== 'EC' || jwk.crv !== CURVE[bits])
      throw new KeyError('keyType')
    if (typeof jwk.x !== 'string' || typeof jwk.y !== 'string')
      throw new KeyError('badJwk')
    return { kty: 'EC', crv: CURVE[bits], x: jwk.x, y: jwk.y }
  }
  if (jwk.kty !== 'RSA') throw new KeyError('keyType')
  if (typeof jwk.n !== 'string' || typeof jwk.e !== 'string')
    throw new KeyError('badJwk')
  return { kty: 'RSA', n: jwk.n, e: jwk.e }
}

async function importPublicKey(
  text: string,
  family: Family,
  bits: Bits,
  kid: unknown,
): Promise<CryptoKey> {
  const params = keyParams(family, bits)
  const trimmed = text.trim()
  if (trimmed.startsWith('{')) {
    const jwk = publicJwk(trimmed, family, bits, kid)
    try {
      return await crypto.subtle.importKey('jwk', jwk, params, false, [
        'verify',
      ])
    } catch {
      throw new KeyError('badJwk')
    }
  }
  if (/PRIVATE KEY/.test(trimmed)) throw new KeyError('privateKey')
  if (/BEGIN CERTIFICATE/.test(trimmed)) throw new KeyError('certificate')
  if (/BEGIN RSA PUBLIC KEY/.test(trimmed)) throw new KeyError('pkcs1')
  const m = /-----BEGIN PUBLIC KEY-----([\s\S]*?)-----END PUBLIC KEY-----/.exec(
    trimmed,
  )
  let der: Uint8Array
  try {
    der = base64ToBytes(m ? m[1]! : trimmed)
  } catch {
    throw new KeyError('badPem')
  }
  try {
    return await crypto.subtle.importKey(
      'spki',
      der as Uint8Array<ArrayBuffer>,
      params,
      false,
      ['verify'],
    )
  } catch {
    // Wrong key type for the algorithm, wrong curve, or not a key at all.
    throw new KeyError('keyType')
  }
}

export interface VerifyInput {
  parts: [string, string, string]
  alg: string
  kid?: unknown
  secret: string
  secretIsBase64: boolean
  publicKey: string
}

/** Checks the signature locally. Never throws. */
export async function verifyJwt(input: VerifyInput): Promise<VerifyResult> {
  if (input.alg.toLowerCase() === 'none')
    return { state: 'none', code: 'algNone' }
  const parsed = parseAlg(input.alg)
  if (!parsed) return { state: 'unsupported', code: 'unsupportedAlg' }
  const { family, bits } = parsed
  const data = new TextEncoder().encode(`${input.parts[0]}.${input.parts[1]}`)
  let signature: Uint8Array
  try {
    signature = base64UrlToBytes(input.parts[2])
  } catch {
    return family === 'HS'
      ? { state: 'invalid', code: 'invalidSecret' }
      : { state: 'invalid', code: 'invalidKey' }
  }
  const sig = signature as Uint8Array<ArrayBuffer>

  try {
    if (family === 'HS') {
      if (!input.secret) return { state: 'idle', code: 'needSecret' }
      if (input.secret.length > MAX_KEY_CHARS)
        return { state: 'error', code: 'keyTooLong' }
      let keyBytes: Uint8Array
      try {
        keyBytes = input.secretIsBase64
          ? base64ToBytes(input.secret)
          : new TextEncoder().encode(input.secret)
      } catch {
        return { state: 'error', code: 'badSecret' }
      }
      if (!keyBytes.length) return { state: 'error', code: 'badSecret' }
      const key = await crypto.subtle.importKey(
        'raw',
        keyBytes as Uint8Array<ArrayBuffer>,
        { name: 'HMAC', hash: HASH[bits] },
        false,
        ['verify'],
      )
      const ok = await crypto.subtle.verify('HMAC', key, sig, data)
      return ok
        ? { state: 'valid', code: 'validSecret' }
        : { state: 'invalid', code: 'invalidSecret' }
    }

    if (!input.publicKey.trim()) return { state: 'idle', code: 'needKey' }
    if (input.publicKey.length > MAX_KEY_CHARS)
      return { state: 'error', code: 'keyTooLong' }
    const key = await importPublicKey(input.publicKey, family, bits, input.kid)
    const algorithm =
      family === 'RS'
        ? { name: 'RSASSA-PKCS1-v1_5' }
        : family === 'PS'
          ? { name: 'RSA-PSS', saltLength: Number(bits) / 8 }
          : { name: 'ECDSA', hash: HASH[bits] }
    const ok = await crypto.subtle.verify(algorithm, key, sig, data)
    return ok
      ? { state: 'valid', code: 'validKey' }
      : { state: 'invalid', code: 'invalidKey' }
  } catch (error) {
    if (error instanceof KeyError) return { state: 'error', code: error.code }
    return { state: 'error', code: 'cryptoFailed' }
  }
}

/**
 * Really signed (HS256) with JWT_SAMPLE_SECRET, and long expired, so the page
 * shows a passing signature and an expiry warning without a live credential.
 */
export const JWT_SAMPLE =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiI0ODIxIiwibmFtZSI6Itix2YrZhSDYp9mE2K3ZhNio2YoiLCJyb2xlIjoiZWRpdG9yIiwic2NvcGUiOiJvcmRlcnM6cmVhZCBvcmRlcnM6d3JpdGUiLCJpc3MiOiJodHRwczovL2FwaS5mcnVnYWxkb21haW4uc2l0ZSIsImF1ZCI6ImZydWdhbC1kYXNoYm9hcmQiLCJpYXQiOjE3NTAwMDAwMDAsImV4cCI6MTc1MDAwMzYwMH0.' +
  'oq1xGRVIxtw9KaZ9tyfK0CgxK943oaOImsRTSQOYvBs'

export const JWT_SAMPLE_SECRET = 'frugaldomain-demo-secret'
