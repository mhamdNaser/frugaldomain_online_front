import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import type { Locale } from '../i18n.ts'
import { kitText } from './kitText.ts'

/**
 * Small shared building blocks for tool widgets. Styles live in index.css
 * under "Tool kit". Keep this file dependency-free: it ships in a shared
 * chunk with whichever tool loads first.
 */

/** Copy text to the clipboard; announces the result politely. */
export function CopyButton({
  text,
  locale,
  label,
  className = 'button-outline small',
  disabled,
}: {
  text: string | (() => string)
  locale: Locale
  /** Accessible label when the visible "Copy" is ambiguous, e.g. "Copy JSON". */
  label?: string
  className?: string
  disabled?: boolean
}) {
  const s = kitText(locale)
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        typeof text === 'function' ? text() : text,
      )
      setState('done')
    } catch {
      setState('failed')
    }
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2000)
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={copy}
        disabled={disabled}
        aria-label={label}
      >
        {state === 'done' ? s.copied : s.copy}
      </button>
      <output className={state === 'failed' ? 'error' : 'copy-done'}>
        {state === 'failed' ? s.copyFailed : ''}
      </output>
    </>
  )
}

/** A radio group drawn as a pill switch. Values are strings. */
export function Segmented<T extends string>({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string
  options: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="segmented">
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}

/**
 * ARIA tabs with arrow-key navigation. Render the active panel yourself with
 * `tabPanelProps(id, value)` so it is labelled by its tab.
 */
export function Tabs<T extends string>({
  id,
  label,
  tabs,
  value,
  onChange,
}: {
  id: string
  label: string
  tabs: readonly { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  function onKey(e: KeyboardEvent<HTMLButtonElement>) {
    const i = tabs.findIndex((tab) => tab.value === value)
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    const step =
      e.key === 'ArrowRight'
        ? rtl
          ? -1
          : 1
        : e.key === 'ArrowLeft'
          ? rtl
            ? 1
            : -1
          : 0
    let next = -1
    if (step) next = (i + step + tabs.length) % tabs.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = tabs.length - 1
    const target = tabs[next]
    if (!target) return
    e.preventDefault()
    onChange(target.value)
    document.getElementById(`${id}-tab-${target.value}`)?.focus()
  }
  return (
    <div role="tablist" aria-label={label} className="tabs">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          id={`${id}-tab-${tab.value}`}
          aria-selected={tab.value === value}
          aria-controls={`${id}-panel-${tab.value}`}
          tabIndex={tab.value === value ? 0 : -1}
          onClick={() => onChange(tab.value)}
          onKeyDown={onKey}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

/** File picker with drag-and-drop. Validation is the caller's job. */
export function FileDrop({
  locale,
  accept,
  label,
  onFile,
  children,
}: {
  locale: Locale
  accept: string
  /** Visible label; defaults to "Choose a file". */
  label?: string
  onFile: (file: File) => void
  children?: ReactNode
}) {
  const s = kitText(locale)
  const id = useId()
  const [over, setOver] = useState(false)
  return (
    <div
      className={over ? 'drop-zone over' : 'drop-zone'}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        const file = e.dataTransfer.files[0]
        if (file) onFile(file)
      }}
    >
      <label htmlFor={id} className="button-outline">
        {label ?? s.chooseFile}
      </label>
      <input
        id={id}
        type="file"
        accept={accept}
        className="visually-hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }}
      />
      <span>{s.dropHint}</span>
      {children}
    </div>
  )
}
