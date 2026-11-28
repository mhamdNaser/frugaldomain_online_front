import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import type { Locale } from '../../i18n.ts'
import { useHydrated } from '../../pages/account/useSearchParam.ts'
import {
  clampLabel,
  computeSlices,
  derivePick,
  MAX_ENTRIES,
  MAX_WEIGHT,
  newId,
  parseEntries,
  randomSeed,
  sha256Hex,
  targetRotation,
  type Entry,
} from './engine.ts'
import { initialEntries, saveEntries, shareUrl } from './persist.ts'
import { tick } from './sound.ts'
import { sampleEntries, w, type WheelKey } from './strings.ts'
import { PALETTE } from './palette.ts'
import { WheelSvg } from './WheelSvg.tsx'

type Tab = 'entries' | 'options' | 'history' | 'fairness'
const TABS: [Tab, WheelKey][] = [
  ['entries', 'tabEntries'],
  ['options', 'tabOptions'],
  ['history', 'tabHistory'],
  ['fairness', 'tabFairness'],
]

interface Proof {
  commitment: string
  seed: string | null
  index: number
  winner: string
  /** The exact list (with effective weights) the result was derived from. */
  list: Entry[]
}

const easeOut = (t: number) => 1 - (1 - t) ** 4

/** Uniform Fisher–Yates shuffle with the cryptographic generator. */
function cryptoShuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0]! % (i + 1)
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

export default function SpinWheel({ locale }: { locale: Locale }) {
  const id = useId()
  const hydrated = useHydrated()
  const defaults = useMemo(
    () =>
      sampleEntries[locale].map((label, i) => ({
        id: `s${i}`,
        label,
        weight: 1,
      })),
    [locale],
  )
  // Prerender shows the sample list; after hydration a shared link or the saved list takes over.
  const [edited, setEdited] = useState<Entry[] | null>(null)
  const entries =
    edited ?? (hydrated ? (initialEntries() ?? defaults) : defaults)

  const [elimination, setElimination] = useState(false)
  const [weighted, setWeighted] = useState(false)
  const [sound, setSound] = useState(true)
  const [duration, setDuration] = useState(5)
  const [removed, setRemoved] = useState<Entry[]>([])
  const [history, setHistory] = useState<{ label: string; at: number }[]>([])
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState<Entry | null>(null)
  const [proof, setProof] = useState<Proof | null>(null)
  const [verifyResult, setVerifyResult] = useState<boolean | null>(null)
  const [tab, setTab] = useState<Tab>('entries')
  const [text, setText] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [notice, setNotice] = useState('')
  const rotationRef = useRef(0)
  const spinRef = useRef<() => void>(() => {})

  const effective = weighted
    ? entries
    : entries.map((e) => ({ ...e, weight: 1 }))
  const slices = computeSlices(effective)

  useEffect(() => {
    if (edited) saveEntries(edited)
  }, [edited])

  const update = (next: Entry[]) => {
    setEdited(next.slice(0, MAX_ENTRIES))
    setWinner(null)
  }

  async function spin() {
    if (spinning || effective.length < 2) return
    const list = effective
    const listSlices = computeSlices(list)
    const seed = randomSeed()
    const commitment = await sha256Hex(seed)
    setWinner(null)
    setVerifyResult(null)
    setSpinning(true)
    setProof({ commitment, seed: null, index: -1, winner: '', list })

    const pick = await derivePick(seed, list)
    const start = rotationRef.current
    const target = targetRotation(
      start,
      listSlices[pick.index]!,
      pick.offset,
      5 + duration,
    )
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ms = reduce ? 0 : duration * 1000
    const began = performance.now()
    let lastSlice = -1

    const finish = () => {
      rotationRef.current = target
      setRotation(target)
      setSpinning(false)
      const won =
        entries.find((e) => e.id === list[pick.index]!.id) ?? list[pick.index]!
      setWinner(won)
      setHistory((h) =>
        [{ label: won.label, at: Date.now() }, ...h].slice(0, 100),
      )
      setProof({ commitment, seed, index: pick.index, winner: won.label, list })
      if (elimination) {
        setRemoved((r) => [...r, won])
        update(entries.filter((e) => e.id !== won.id))
        setWinner(won)
      }
    }

    if (ms === 0) return finish()
    const frame = (now: number) => {
      const t = Math.min(1, (now - began) / ms)
      const angle = start + (target - start) * easeOut(t)
      rotationRef.current = angle
      setRotation(angle)
      if (sound) {
        const under = (((360 - angle) % 360) + 360) % 360
        const current = listSlices.findIndex(
          (s) => under >= s.start && under < s.end,
        )
        if (current !== lastSlice) {
          if (lastSlice !== -1) tick()
          lastSlice = current
        }
      }
      if (t < 1) requestAnimationFrame(frame)
      else finish()
    }
    requestAnimationFrame(frame)
  }

  useEffect(() => {
    spinRef.current = () => void spin()
  })

  // Space spins, unless the visitor is typing or on a control that uses Space itself.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (
        e.code !== 'Space' ||
        target.closest('input, textarea, select, button, a')
      )
        return
      e.preventDefault()
      spinRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function add(event: FormEvent) {
    event.preventDefault()
    const label = clampLabel(draft)
    if (!label || entries.length >= MAX_ENTRIES) return
    update([...entries, { id: newId(), label, weight: 1 }])
    setDraft('')
  }

  async function verify() {
    if (!proof?.seed) return
    const okCommitment = (await sha256Hex(proof.seed)) === proof.commitment
    const recomputed = await derivePick(proof.seed, proof.list)
    setVerifyResult(okCommitment && recomputed.index === proof.index)
  }

  async function copy(textToCopy: string, done: string) {
    try {
      await navigator.clipboard.writeText(textToCopy)
      setNotice(done)
    } catch {
      setNotice(w(locale, 'copyFailed'))
    }
  }

  const time = new Intl.DateTimeFormat(locale, { timeStyle: 'medium' })

  return (
    <div className="wheel-tool">
      <div className="wheel-stage">
        <ul className="wheel-badges">
          <li>{w(locale, 'badgeFair')}</li>
          <li>{w(locale, 'badgePrivate')}</li>
          {elimination && <li>{w(locale, 'badgeElimination')}</li>}
          {weighted && <li>{w(locale, 'badgeWeights')}</li>}
        </ul>
        <WheelSvg
          slices={slices}
          rotation={rotation}
          label={w(locale, 'wheelLabel', { count: entries.length })}
          winnerIndex={
            winner && !elimination
              ? slices.findIndex((s) => s.entry.id === winner.id)
              : null
          }
        />
        <button
          type="button"
          className="button spin-button"
          disabled={spinning || effective.length < 2}
          onClick={() => void spin()}
        >
          {spinning ? w(locale, 'spinning') : w(locale, 'spin')}
        </button>
        <p className="hint">
          {effective.length < 2 ? w(locale, 'needTwo') : w(locale, 'spaceHint')}
        </p>
        <output className="wheel-result" aria-live="polite">
          {winner && (
            <>
              <span className="hint">{w(locale, 'winner')}</span>
              <strong dir="auto">{winner.label}</strong>
              <span className="actions">
                {!elimination && (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => {
                      setRemoved((r) => [...r, winner])
                      update(entries.filter((e) => e.id !== winner.id))
                    }}
                  >
                    {w(locale, 'removeWinner')}
                  </button>
                )}
                <button
                  type="button"
                  className="button secondary"
                  disabled={effective.length < 2}
                  onClick={() => void spin()}
                >
                  {w(locale, 'spinAgain')}
                </button>
              </span>
            </>
          )}
        </output>
      </div>

      <div className="wheel-panel">
        <div
          className="wheel-tabs"
          role="tablist"
          aria-label={w(locale, 'tabEntries')}
        >
          {TABS.map(([value, key]) => (
            <button
              key={value}
              type="button"
              role="tab"
              id={`${id}-tab-${value}`}
              aria-selected={tab === value}
              aria-controls={`${id}-panel`}
              tabIndex={tab === value ? 0 : -1}
              onClick={() => setTab(value)}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
                const i = TABS.findIndex(([v]) => v === tab)
                const step =
                  (e.key === 'ArrowRight') === (locale === 'ar') ? -1 : 1
                const next = TABS[(i + step + TABS.length) % TABS.length]![0]
                setTab(next)
                document.getElementById(`${id}-tab-${next}`)?.focus()
              }}
            >
              {w(locale, key)}
            </button>
          ))}
        </div>

        <div
          className="wheel-tabpanel"
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${tab}`}
        >
          {tab === 'entries' &&
            (text === null ? (
              <>
                <form className="wheel-add" onSubmit={add}>
                  <label htmlFor={`${id}-add`} className="visually-hidden">
                    {w(locale, 'addPlaceholder')}
                  </label>
                  <input
                    id={`${id}-add`}
                    type="text"
                    dir="auto"
                    value={draft}
                    maxLength={60}
                    placeholder={w(locale, 'addPlaceholder')}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="button"
                    disabled={!draft.trim() || entries.length >= MAX_ENTRIES}
                  >
                    {w(locale, 'add')}
                  </button>
                </form>
                <ul className="wheel-entries">
                  {entries.map((e, i) => (
                    <li key={e.id}>
                      {/* SVG fill attribute, not a style attribute: the CSP blocks inline styles */}
                      <svg
                        className="dot"
                        viewBox="0 0 10 10"
                        aria-hidden="true"
                      >
                        <circle
                          cx="5"
                          cy="5"
                          r="5"
                          fill={PALETTE[i % PALETTE.length]}
                        />
                      </svg>
                      <span className="entry-label" dir="auto">
                        {e.label}
                      </span>
                      {weighted && (
                        <select
                          aria-label={w(locale, 'weightOf', { label: e.label })}
                          value={e.weight}
                          onChange={(ev) =>
                            update(
                              entries.map((x) =>
                                x.id === e.id
                                  ? { ...x, weight: Number(ev.target.value) }
                                  : x,
                              ),
                            )
                          }
                        >
                          {Array.from(
                            { length: MAX_WEIGHT },
                            (_, k) => k + 1,
                          ).map((v) => (
                            <option key={v} value={v}>
                              ×{v}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        type="button"
                        className="icon-button"
                        aria-label={w(locale, 'removeEntry', {
                          label: e.label,
                        })}
                        onClick={() =>
                          update(entries.filter((x) => x.id !== e.id))
                        }
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="hint">
                  {w(locale, 'count', {
                    count: entries.length,
                    max: MAX_ENTRIES,
                  })}
                </p>
                <div className="actions wheel-actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() =>
                      setText(entries.map((e) => e.label).join('\n'))
                    }
                  >
                    {w(locale, 'editAsText')}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => update(cryptoShuffle(entries))}
                  >
                    {w(locale, 'shuffle')}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() =>
                      update(
                        [...entries].sort((a, b) =>
                          a.label.localeCompare(b.label, locale),
                        ),
                      )
                    }
                  >
                    {w(locale, 'sort')}
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => {
                      const seen = new Set<string>()
                      update(
                        entries.filter((e) => {
                          const k = e.label.toLocaleLowerCase(locale)
                          return seen.has(k) ? false : (seen.add(k), true)
                        }),
                      )
                    }}
                  >
                    {w(locale, 'dedupe')}
                  </button>
                  {removed.length > 0 && (
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => {
                        update([...entries, ...removed])
                        setRemoved([])
                      }}
                    >
                      {w(locale, 'restore')}
                    </button>
                  )}
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => update([])}
                  >
                    {w(locale, 'clear')}
                  </button>
                </div>
              </>
            ) : (
              <div className="field">
                <label htmlFor={`${id}-text`}>{w(locale, 'textHelp')}</label>
                <textarea
                  id={`${id}-text`}
                  dir="auto"
                  rows={10}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
                <button
                  type="button"
                  className="button"
                  onClick={() => {
                    update(parseEntries(text))
                    setText(null)
                  }}
                >
                  {w(locale, 'doneEditing')}
                </button>
              </div>
            ))}

          {tab === 'options' && (
            <div className="stack">
              <label className="check">
                <input
                  type="checkbox"
                  checked={elimination}
                  onChange={(e) => setElimination(e.target.checked)}
                />
                {w(locale, 'optElimination')}
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={weighted}
                  onChange={(e) => setWeighted(e.target.checked)}
                />
                {w(locale, 'optWeights')}
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={sound}
                  onChange={(e) => setSound(e.target.checked)}
                />
                {w(locale, 'optSound')}
              </label>
              <div className="field">
                <label htmlFor={`${id}-duration`}>
                  {w(locale, 'optDuration', { s: duration })}
                </label>
                <input
                  id={`${id}-duration`}
                  type="range"
                  min={2}
                  max={12}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                />
              </div>
              <button
                type="button"
                className="button secondary"
                onClick={() =>
                  void copy(shareUrl(entries), w(locale, 'linkCopied'))
                }
              >
                {w(locale, 'shareLink')}
              </button>
            </div>
          )}

          {tab === 'history' &&
            (history.length === 0 ? (
              <p className="hint">{w(locale, 'historyEmpty')}</p>
            ) : (
              <>
                <ol className="wheel-history">
                  {history.map((h) => (
                    <li key={h.at}>
                      <span dir="auto">{h.label}</span>
                      <span className="hint">{time.format(h.at)}</span>
                    </li>
                  ))}
                </ol>
                <div className="actions">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() =>
                      void copy(
                        history
                          .map((h) => `${time.format(h.at)} — ${h.label}`)
                          .join('\n'),
                        '✓',
                      )
                    }
                  >
                    {w(locale, 'copyResults')}
                  </button>
                  <button
                    type="button"
                    className="button danger"
                    onClick={() => setHistory([])}
                  >
                    {w(locale, 'clearHistory')}
                  </button>
                </div>
              </>
            ))}

          {tab === 'fairness' && (
            <div className="stack">
              <p className="hint">{w(locale, 'fairIntro')}</p>
              {!proof ? (
                <p>{w(locale, 'fairNone')}</p>
              ) : (
                <dl className="proof">
                  <dt>{w(locale, 'commitment')}</dt>
                  <dd dir="ltr">{proof.commitment}</dd>
                  <dt>{w(locale, 'seed')}</dt>
                  <dd dir="ltr">{proof.seed ?? '…'}</dd>
                  {proof.seed && (
                    <>
                      <dt>{w(locale, 'winner')}</dt>
                      <dd dir="auto">{proof.winner}</dd>
                    </>
                  )}
                </dl>
              )}
              {proof?.seed && (
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => void verify()}
                >
                  {w(locale, 'verify')}
                </button>
              )}
              {verifyResult !== null && (
                <p className={verifyResult ? 'notice' : 'error'}>
                  {w(locale, verifyResult ? 'verified' : 'notVerified')}
                </p>
              )}
            </div>
          )}
          <output className="hint" aria-live="polite">
            {notice}
          </output>
        </div>
      </div>
    </div>
  )
}
