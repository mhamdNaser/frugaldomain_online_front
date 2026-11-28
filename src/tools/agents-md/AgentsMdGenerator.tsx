import { useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, Segmented } from '../kit.tsx'
import { analyseText, formatNumber } from '../token-calculator/estimate.ts'
import {
  COMMAND_KEYS,
  CONVENTIONS,
  FORMATS,
  MANAGERS,
  PRESET_IDS,
  PRESETS,
  STACKS,
  type Answers,
  type CommandKey,
  type FormatId,
  type PresetId,
} from './generate.ts'
import {
  am,
  commandLabel,
  commandPlaceholder,
  conventionLabel,
  formatNote,
  presetLabel,
  type AgentsKey,
} from './strings.ts'

const LIMITS = { short: 100, line: 300, block: 5000 } as const

const toggle = (list: string[], value: string) =>
  list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

export default function AgentsMdGenerator({ locale }: { locale: Locale }) {
  const s = (key: AgentsKey, vars?: Record<string, string | number>) =>
    am(locale, key, vars)
  const id = useId()
  const [preset, setPreset] = useState<PresetId | null>('laravel-react')
  const [answers, setAnswers] = useState<Answers>(PRESETS['laravel-react'])
  const [format, setFormat] = useState<FormatId>('agents')

  const patch = (changes: Partial<Answers>) => {
    setPreset(null)
    setAnswers((a) => ({ ...a, ...changes }))
  }
  const setCommand = (key: CommandKey, value: string) =>
    patch({ commands: { ...answers.commands, [key]: value } })

  const active = FORMATS.find((f) => f.id === format) ?? FORMATS[0]!
  const output = useMemo(() => active.build(answers), [active, answers])
  const tokens = useMemo(() => analyseText(output).tokens, [output])

  return (
    <div className="tool-cols">
      <section aria-labelledby={`${id}-form`}>
        <fieldset className="agents-md-presets">
          <legend>{s('presets')}</legend>
          <p className="hint">{s('presetsHint')}</p>
          <ul className="chip-list">
            {PRESET_IDS.map((p) => (
              <li key={p}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={preset === p}
                  onClick={() => {
                    setPreset(p)
                    setAnswers(PRESETS[p])
                  }}
                >
                  {presetLabel[p][locale]}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>

        <h2 id={`${id}-form`}>{s('formTitle')}</h2>
        <p className="hint">{s('formHint')}</p>

        <h3>{s('project')}</h3>
        <div className="field">
          <label htmlFor={`${id}-project`}>{s('projectName')}</label>
          <input
            id={`${id}-project`}
            dir="auto"
            maxLength={LIMITS.short}
            placeholder="Acme Platform"
            value={answers.project}
            onChange={(e) => patch({ project: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-manager`}>{s('manager')}</label>
          <select
            id={`${id}-manager`}
            dir="ltr"
            value={answers.manager}
            aria-describedby={`${id}-manager-hint`}
            onChange={(e) => patch({ manager: e.target.value })}
          >
            {MANAGERS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <p id={`${id}-manager-hint`} className="hint">
            {s('managerHint')}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-summary`}>{s('summary')}</label>
          <input
            id={`${id}-summary`}
            dir="auto"
            maxLength={LIMITS.line}
            placeholder="A Laravel API with a React front end."
            value={answers.summary}
            onChange={(e) => patch({ summary: e.target.value })}
          />
        </div>
        <fieldset className="agents-md-group">
          <legend>{s('stack')}</legend>
          <ul className="chip-list">
            {STACKS.map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={answers.stacks.includes(st.id)}
                  onClick={() =>
                    patch({ stacks: toggle(answers.stacks, st.id) })
                  }
                >
                  {st.label}
                </button>
              </li>
            ))}
          </ul>
        </fieldset>

        <h3>{s('commands')}</h3>
        <p className="hint">{s('commandsHint')}</p>
        <div className="agents-md-commands">
          {COMMAND_KEYS.map((key) => (
            <div className="field" key={key}>
              <label htmlFor={`${id}-cmd-${key}`}>
                {commandLabel[key][locale]}
              </label>
              <input
                id={`${id}-cmd-${key}`}
                className="mono"
                dir="ltr"
                spellCheck={false}
                maxLength={LIMITS.line}
                placeholder={commandPlaceholder[key]}
                value={answers.commands[key] ?? ''}
                onChange={(e) => setCommand(key, e.target.value)}
              />
            </div>
          ))}
        </div>
        <div className="field">
          <label htmlFor={`${id}-layout`}>{s('layout')}</label>
          <textarea
            id={`${id}-layout`}
            className="mono agents-md-short"
            dir="ltr"
            spellCheck={false}
            rows={4}
            maxLength={LIMITS.block}
            aria-describedby={`${id}-layout-hint`}
            placeholder="src/generated/   built by codegen, never edit by hand"
            value={answers.layout}
            onChange={(e) => patch({ layout: e.target.value })}
          />
          <p id={`${id}-layout-hint`} className="hint">
            {s('layoutHint')}
          </p>
        </div>

        <h3>{s('rules')}</h3>
        <p className="hint">{s('rulesHint')}</p>
        <fieldset className="agents-md-group">
          <legend>{s('commonRules')}</legend>
          {CONVENTIONS.map((c) => (
            <label className="check" key={c.id}>
              <input
                type="checkbox"
                checked={answers.conventions.includes(c.id)}
                onChange={() =>
                  patch({ conventions: toggle(answers.conventions, c.id) })
                }
              />
              <span>{conventionLabel[c.id]?.[locale] ?? c.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="field">
          <label htmlFor={`${id}-rules`}>{s('ownRules')}</label>
          <textarea
            id={`${id}-rules`}
            className="agents-md-short"
            dir="auto"
            rows={4}
            maxLength={LIMITS.block}
            aria-describedby={`${id}-rules-hint`}
            value={answers.rules}
            onChange={(e) => patch({ rules: e.target.value })}
          />
          <p id={`${id}-rules-hint`} className="hint">
            {s('ownRulesHint')}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-testing`}>{s('testing')}</label>
          <textarea
            id={`${id}-testing`}
            className="agents-md-short"
            dir="auto"
            rows={2}
            maxLength={LIMITS.block}
            aria-describedby={`${id}-testing-hint`}
            placeholder="Feature tests live in tests/Feature and hit the real database."
            value={answers.testing}
            onChange={(e) => patch({ testing: e.target.value })}
          />
          <p id={`${id}-testing-hint`} className="hint">
            {s('testingHint')}
          </p>
        </div>
      </section>

      <section aria-labelledby={`${id}-file`} className="agents-md-output">
        <h2 id={`${id}-file`}>{s('fileTitle')}</h2>
        <Segmented
          legend={s('format')}
          value={format}
          onChange={setFormat}
          options={FORMATS.map((f) => ({ value: f.id, label: f.label }))}
        />
        <p className="hint">
          {formatNote[format][locale]} {s('saveAs')}{' '}
          <code dir="ltr">{active.path}</code>
        </p>
        <textarea
          className="mono agents-md-preview"
          dir="ltr"
          readOnly
          spellCheck={false}
          aria-label={s('preview', { name: active.label })}
          value={output}
        />
        <p className="hint" aria-live="polite">
          {s('weight', {
            lines: formatNumber(output.split('\n').length),
            chars: formatNumber(output.length),
            tokens: formatNumber(tokens),
          })}
        </p>
        <div className="tool-bar">
          <CopyButton
            text={output}
            locale={locale}
            label={s('copyFile')}
            className="button-outline"
          />
          <button
            type="button"
            className="button"
            onClick={() =>
              downloadBlob(
                new Blob([output], {
                  type:
                    format === 'cursor'
                      ? 'text/plain;charset=utf-8'
                      : 'text/markdown;charset=utf-8',
                }),
                active.filename,
              )
            }
          >
            {s('download', { name: active.filename })}
          </button>
        </div>
      </section>
    </div>
  )
}
