import { useDeferredValue, useEffect, useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { CopyButton } from '../kit.tsx'
import {
  decodeJwt,
  JWT_SAMPLE,
  JWT_SAMPLE_SECRET,
  parseAlg,
  relativeParts,
  staticNotes,
  TIME_CLAIMS,
  timeNotes,
  verifyJwt,
  type VerifyResult,
} from './jwt.ts'
import { claimKey, tj } from './strings.ts'

const MAX_DATE_SECONDS = 8.64e12 / 1000

function showValue(value: unknown): string {
  return typeof value === 'string' ? value : JSON.stringify(value)
}

function TimeDetail({
  locale,
  seconds,
  now,
}: {
  locale: Locale
  seconds: number
  now: number
}) {
  if (!Number.isFinite(seconds) || Math.abs(seconds) > MAX_DATE_SECONDS)
    return null
  const date = new Date(seconds * 1000)
  const local = new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(date)
  const [count, unit] = relativeParts(seconds - now)
  const relative = new Intl.RelativeTimeFormat(locale, {
    numeric: 'auto',
  }).format(count, unit)
  return (
    <span className="hint jwt-decoder-time">
      {local} (<bdi dir="ltr">{date.toISOString().replace('.000Z', 'Z')}</bdi>)
      · {relative}
    </span>
  )
}

export default function JwtDecoder({ locale }: { locale: Locale }) {
  const id = useId()
  const [token, setToken] = useState(JWT_SAMPLE)
  const [secret, setSecret] = useState(JWT_SAMPLE_SECRET)
  const [secretIsBase64, setSecretIsBase64] = useState(false)
  const [publicKey, setPublicKey] = useState('')
  const [now, setNow] = useState<number | null>(null)
  const [verified, setVerified] = useState<{
    key: string
    result: VerifyResult
  } | null>(null)

  // The clock is read only after hydration, so prerendered HTML matches.
  useEffect(() => {
    const tick = () => setNow(Math.floor(Date.now() / 1000))
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])

  const deferredToken = useDeferredValue(token)
  const decoded = useMemo(() => decodeJwt(deferredToken), [deferredToken])
  const family = decoded.ok ? parseAlg(decoded.alg)?.family : undefined
  const inputsKey = decoded.ok
    ? [
        decoded.parts.join('.'),
        family === 'HS' ? `${secretIsBase64}:${secret}` : publicKey,
      ].join('|')
    : ''

  useEffect(() => {
    if (!decoded.ok) return
    let cancelled = false
    const timer = setTimeout(() => {
      void verifyJwt({
        parts: decoded.parts,
        alg: decoded.alg,
        kid: decoded.header.kid,
        secret,
        secretIsBase64,
        publicKey,
      }).then((result) => {
        if (!cancelled) setVerified({ key: inputsKey, result })
      })
    }, 150)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [decoded, secret, secretIsBase64, publicKey, inputsKey])

  const result = verified?.key === inputsKey ? verified.result : null
  const notes = decoded.ok
    ? [
        ...staticNotes(decoded),
        ...(now === null ? [] : timeNotes(decoded.payload, now)),
      ]
    : []

  let status = '—'
  if (decoded.ok && now !== null) {
    const exp = decoded.payload.exp
    const nbf = decoded.payload.nbf
    if (typeof exp === 'number' && exp <= now)
      status = tj(locale, 'statusExpired')
    else if (typeof nbf === 'number' && nbf > now)
      status = tj(locale, 'statusNotYet')
    else if (typeof exp === 'number') status = tj(locale, 'statusLive')
    else status = tj(locale, 'statusNoExp')
  }

  const headerJson = decoded.ok ? JSON.stringify(decoded.header, null, 2) : ''
  const payloadJson = decoded.ok ? JSON.stringify(decoded.payload, null, 2) : ''
  const alg = decoded.ok ? decoded.alg : ''

  return (
    <div>
      <p className="notice">{tj(locale, 'privacy')}</p>
      <div className="tool-cols">
        <div>
          <div className="field">
            <label htmlFor={`${id}-token`}>{tj(locale, 'token')}</label>
            <textarea
              id={`${id}-token`}
              className="mono jwt-decoder-token"
              dir="ltr"
              spellCheck={false}
              autoComplete="off"
              value={token}
              aria-describedby={`${id}-token-hint ${id}-decode`}
              aria-invalid={!decoded.ok}
              onChange={(e) => setToken(e.target.value)}
            />
            <p id={`${id}-token-hint`} className="hint">
              {tj(locale, 'tokenHint')}
            </p>
          </div>
          <div className="tool-bar">
            <button
              type="button"
              className="button-outline small"
              onClick={() => {
                setToken(JWT_SAMPLE)
                setSecret(JWT_SAMPLE_SECRET)
                setSecretIsBase64(false)
              }}
            >
              {tj(locale, 'sample')}
            </button>
            <button
              type="button"
              className="button-outline small"
              onClick={() => setToken('')}
            >
              {tj(locale, 'clear')}
            </button>
          </div>

          <div id={`${id}-decode`} aria-live="polite">
            {!decoded.ok ? (
              decoded.error === 'empty' ? (
                <p className="status">{tj(locale, 'err_empty')}</p>
              ) : (
                <p className="error" role="alert">
                  {tj(locale, `err_${decoded.error}`, {
                    count: decoded.count ?? 0,
                  })}
                </p>
              )
            ) : (
              notes.length > 0 && (
                <ul className="issue-list">
                  {notes.map((n) => (
                    <li key={n.code} className={n.level}>
                      {tj(locale, `note_${n.code}`, { alg })}
                    </li>
                  ))}
                </ul>
              )
            )}
          </div>

          {decoded.ok && (
            <>
              <div className="stat-row">
                <div>
                  <strong dir="ltr">{alg || '—'}</strong>
                  <span>{tj(locale, 'algorithm')}</span>
                </div>
                <div>
                  <strong>
                    {new Intl.NumberFormat(locale).format(
                      Object.keys(decoded.payload).length,
                    )}
                  </strong>
                  <span>{tj(locale, 'claimsCount')}</span>
                </div>
                <div>
                  <strong>{status}</strong>
                  <span>{tj(locale, 'status')}</span>
                </div>
              </div>

              <h2 className="jwt-decoder-h">{tj(locale, 'signature')}</h2>
              {family === 'HS' && (
                <>
                  <p className="hint">{tj(locale, 'hmacHint')}</p>
                  <div className="field">
                    <label htmlFor={`${id}-secret`}>
                      {tj(locale, 'secret')}
                    </label>
                    <input
                      id={`${id}-secret`}
                      dir="ltr"
                      spellCheck={false}
                      autoComplete="off"
                      value={secret}
                      aria-describedby={`${id}-secret-hint`}
                      onChange={(e) => setSecret(e.target.value)}
                    />
                    <p id={`${id}-secret-hint`} className="hint">
                      {tj(locale, 'secretHint')}
                    </p>
                  </div>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={secretIsBase64}
                      onChange={(e) => setSecretIsBase64(e.target.checked)}
                    />
                    <span>{tj(locale, 'secretBase64')}</span>
                  </label>
                </>
              )}
              {family && family !== 'HS' && (
                <>
                  <p className="hint">{tj(locale, 'asymHint')}</p>
                  <div className="field">
                    <label htmlFor={`${id}-key`}>
                      {tj(locale, 'publicKey')}
                    </label>
                    <textarea
                      id={`${id}-key`}
                      className="mono jwt-decoder-key"
                      dir="ltr"
                      spellCheck={false}
                      autoComplete="off"
                      value={publicKey}
                      placeholder={
                        '-----BEGIN PUBLIC KEY-----\n…\n-----END PUBLIC KEY-----'
                      }
                      aria-describedby={`${id}-key-hint`}
                      onChange={(e) => setPublicKey(e.target.value)}
                    />
                    <p id={`${id}-key-hint`} className="hint">
                      {tj(locale, 'publicKeyHint')}
                    </p>
                  </div>
                </>
              )}
              <div aria-live="polite">
                {!result ? (
                  <p className="status">{tj(locale, 'checking')}</p>
                ) : (
                  <p
                    className={
                      result.state === 'valid'
                        ? 'ok'
                        : result.state === 'idle' ||
                            result.state === 'unsupported'
                          ? 'status'
                          : 'bad'
                    }
                  >
                    <strong>{tj(locale, `v_${result.code}`, { alg })}</strong>
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <div>
          {decoded.ok && (
            <>
              <h2 className="jwt-decoder-h">{tj(locale, 'header')}</h2>
              <pre
                className="code-out wrap"
                dir="ltr"
                aria-label={tj(locale, 'header')}
              >
                {headerJson}
              </pre>
              <div className="tool-bar">
                <CopyButton
                  locale={locale}
                  text={headerJson}
                  label={tj(locale, 'copyHeader')}
                />
              </div>

              <h2 className="jwt-decoder-h">{tj(locale, 'payload')}</h2>
              <pre
                className="code-out wrap"
                dir="ltr"
                aria-label={tj(locale, 'payload')}
              >
                {payloadJson}
              </pre>
              <div className="tool-bar">
                <CopyButton
                  locale={locale}
                  text={payloadJson}
                  label={tj(locale, 'copyPayload')}
                />
              </div>

              <h2 className="jwt-decoder-h">{tj(locale, 'claims')}</h2>
              <p className="hint">{tj(locale, 'timesNote')}</p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">{tj(locale, 'claim')}</th>
                      <th scope="col">{tj(locale, 'value')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(decoded.payload).map(([name, value]) => {
                      const meaning = claimKey(name)
                      return (
                        <tr key={name}>
                          <td>
                            <code dir="ltr">{name}</code>
                            {meaning && (
                              <span className="hint jwt-decoder-time">
                                {tj(locale, meaning)}
                              </span>
                            )}
                          </td>
                          <td>
                            <span dir="auto" className="mono jwt-decoder-value">
                              {showValue(value)}
                            </span>
                            {TIME_CLAIMS.has(name) &&
                              typeof value === 'number' &&
                              now !== null && (
                                <TimeDetail
                                  locale={locale}
                                  seconds={value}
                                  now={now}
                                />
                              )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
