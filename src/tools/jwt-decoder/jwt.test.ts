import { describe, expect, test } from 'vitest'
import {
  decodeJwt,
  JWT_SAMPLE,
  JWT_SAMPLE_SECRET,
  relativeParts,
  staticNotes,
  timeNotes,
  verifyJwt,
  type VerifyInput,
} from './jwt.ts'

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const enc = (o: unknown) => b64url(new TextEncoder().encode(JSON.stringify(o)))

async function sign(
  header: Record<string, unknown>,
  payload: Record<string, unknown>,
  key: CryptoKey,
  algorithm: AlgorithmIdentifier | RsaPssParams | EcdsaParams,
) {
  const data = `${enc(header)}.${enc(payload)}`
  const sig = await crypto.subtle.sign(
    algorithm,
    key,
    new TextEncoder().encode(data),
  )
  return `${data}.${b64url(new Uint8Array(sig))}`
}

async function spkiPem(key: CryptoKey) {
  const der = new Uint8Array(await crypto.subtle.exportKey('spki', key))
  const body = btoa(String.fromCharCode(...der)).replace(/.{64}/g, '$&\n')
  return `-----BEGIN PUBLIC KEY-----\n${body}\n-----END PUBLIC KEY-----`
}

function input(token: string, extra: Partial<VerifyInput>): VerifyInput {
  const d = decodeJwt(token)
  if (!d.ok) throw new Error(d.error)
  return {
    parts: d.parts,
    alg: d.alg,
    kid: d.header.kid,
    secret: '',
    secretIsBase64: false,
    publicKey: '',
    ...extra,
  }
}

describe('decodeJwt', () => {
  test('decodes the sample, including UTF-8 claims and a Bearer prefix', () => {
    const d = decodeJwt(`Bearer ${JWT_SAMPLE}`)
    expect(d.ok).toBe(true)
    if (!d.ok) return
    expect(d.header).toEqual({ alg: 'HS256', typ: 'JWT' })
    expect(d.payload.name).toBe('ريم الحلبي')
    expect(d.payload.exp).toBe(1750003600)
  })
  test('errors', () => {
    expect(decodeJwt('')).toEqual({ ok: false, error: 'empty' })
    expect(decodeJwt('a.b')).toEqual({ ok: false, error: 'parts', count: 2 })
    expect(decodeJwt('a.b.c.d.e')).toEqual({ ok: false, error: 'jwe' })
    expect(decodeJwt('!!.e30.x')).toMatchObject({ error: 'header' })
    expect(decodeJwt(`${enc({ alg: 'HS256' })}.${enc([1])}.x`)).toMatchObject({
      error: 'payload',
    })
    expect(decodeJwt('x'.repeat(100_001))).toMatchObject({ error: 'tooLong' })
  })
})

test('notes and time helpers', () => {
  const d = decodeJwt(`${enc({ alg: 'none' })}.${enc({ nbf: 200, iat: 500 })}.`)
  if (!d.ok) throw new Error()
  expect(staticNotes(d).map((n) => n.code)).toEqual(['algNone', 'noExp'])
  expect(timeNotes(d.payload, 100).map((n) => n.code)).toEqual([
    'notYet',
    'issuedInFuture',
  ])
  expect(timeNotes({ exp: 100 }, 100).map((n) => n.code)).toEqual(['expired'])
  expect(relativeParts(-7200)).toEqual([-2, 'hour'])
  expect(relativeParts(30)).toEqual([30, 'second'])
})

describe('verifyJwt', () => {
  test('HS256 sample verifies with its secret and fails with another', async () => {
    expect(
      await verifyJwt(input(JWT_SAMPLE, { secret: JWT_SAMPLE_SECRET })),
    ).toEqual({ state: 'valid', code: 'validSecret' })
    expect(await verifyJwt(input(JWT_SAMPLE, { secret: 'nope' }))).toEqual({
      state: 'invalid',
      code: 'invalidSecret',
    })
    expect(await verifyJwt(input(JWT_SAMPLE, {}))).toMatchObject({
      state: 'idle',
    })
  })

  test('HS512 with a base64 secret', async () => {
    const raw = new Uint8Array([1, 2, 3, 250, 251, 252])
    const key = await crypto.subtle.importKey(
      'raw',
      raw,
      { name: 'HMAC', hash: 'SHA-512' },
      false,
      ['sign'],
    )
    const token = await sign({ alg: 'HS512' }, { sub: 'x' }, key, 'HMAC')
    const secret = btoa(String.fromCharCode(...raw))
    expect(
      await verifyJwt(input(token, { secret, secretIsBase64: true })),
    ).toMatchObject({ state: 'valid' })
    expect(
      await verifyJwt(input(token, { secret: '***', secretIsBase64: true })),
    ).toEqual({ state: 'error', code: 'badSecret' })
  })

  test('alg none is never verified; unknown algs are unsupported', async () => {
    const none = `${enc({ alg: 'none' })}.${enc({ sub: 'x' })}.`
    expect(await verifyJwt(input(none, { secret: 'x' }))).toEqual({
      state: 'none',
      code: 'algNone',
    })
    const ed = `${enc({ alg: 'EdDSA' })}.${enc({})}.AA`
    expect(await verifyJwt(input(ed, {}))).toMatchObject({
      state: 'unsupported',
    })
  })

  test('RS256 and PS256 with a PEM, JWK and JWKS', async () => {
    for (const [alg, name, params] of [
      ['RS256', 'RSASSA-PKCS1-v1_5', { name: 'RSASSA-PKCS1-v1_5' }],
      ['PS256', 'RSA-PSS', { name: 'RSA-PSS', saltLength: 32 }],
    ] as const) {
      const pair = await crypto.subtle.generateKey(
        {
          name,
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256',
        },
        true,
        ['sign', 'verify'],
      )
      const token = await sign(
        { alg, kid: 'k2' },
        { sub: '1' },
        pair.privateKey,
        params,
      )
      const pem = await spkiPem(pair.publicKey)
      expect(await verifyJwt(input(token, { publicKey: pem }))).toEqual({
        state: 'valid',
        code: 'validKey',
      })
      const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
      const jwks = JSON.stringify({
        keys: [
          { ...jwk, kid: 'k1', n: 'AQAB' },
          { ...jwk, kid: 'k2' },
        ],
      })
      expect(await verifyJwt(input(token, { publicKey: jwks }))).toMatchObject({
        state: 'valid',
      })
      const priv = await crypto.subtle.exportKey('jwk', pair.privateKey)
      expect(
        await verifyJwt(input(token, { publicKey: JSON.stringify(priv) })),
      ).toEqual({ state: 'error', code: 'privateKey' })
      const tampered = token.replace(/\.[^.]+\./, `.${enc({ sub: '2' })}.`)
      expect(await verifyJwt(input(tampered, { publicKey: pem }))).toEqual({
        state: 'invalid',
        code: 'invalidKey',
      })
    }
  })

  test('ES256 with a PEM; wrong curve and bad keys are explained', async () => {
    const pair = await crypto.subtle.generateKey(
      { name: 'ECDSA', namedCurve: 'P-256' },
      true,
      ['sign', 'verify'],
    )
    const token = await sign({ alg: 'ES256' }, { sub: '1' }, pair.privateKey, {
      name: 'ECDSA',
      hash: 'SHA-256',
    })
    const pem = await spkiPem(pair.publicKey)
    expect(await verifyJwt(input(token, { publicKey: pem }))).toMatchObject({
      state: 'valid',
    })
    const es384 = token.replace(enc({ alg: 'ES256' }), enc({ alg: 'ES384' }))
    expect(await verifyJwt(input(es384, { publicKey: pem }))).toEqual({
      state: 'error',
      code: 'keyType',
    })
    const cases: [string, string][] = [
      [
        '-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----',
        'privateKey',
      ],
      [
        '-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----',
        'certificate',
      ],
      [
        '-----BEGIN RSA PUBLIC KEY-----\nAAAA\n-----END RSA PUBLIC KEY-----',
        'pkcs1',
      ],
      ['not a key!', 'badPem'],
      ['{"kty":"EC"', 'badJwk'],
    ]
    for (const [publicKey, code] of cases)
      expect(await verifyJwt(input(token, { publicKey }))).toEqual({
        state: 'error',
        code,
      })
  })
})
