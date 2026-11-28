import { useId, useMemo, useState } from 'react'
import type { Locale } from '../../i18n.ts'
import { downloadBlob } from '../download.ts'
import { CopyButton, Segmented } from '../kit.tsx'
import {
  FORMATS,
  lintTool,
  SAMPLE_TOOL,
  serialise,
  TYPES,
  type FormatId,
  type Parameter,
  type ParamType,
  type Tool,
} from './schema.ts'
import {
  formatNote,
  lintMessage,
  ts,
  typeLabel,
  type SchemaKey,
} from './strings.ts'

export const MAX_PARAMS = 50
const MAX = {
  name: 128,
  description: 4000,
  paramDescription: 1000,
  choices: 1000,
}

export default function ToolSchemaBuilder({ locale }: { locale: Locale }) {
  const s = (key: SchemaKey, vars?: Record<string, string | number>) =>
    ts(locale, key, vars)
  const id = useId()
  const [tool, setTool] = useState<Tool>(SAMPLE_TOOL)
  const [format, setFormat] = useState<FormatId>('anthropic')
  const [nextKey, setNextKey] = useState(1)

  const output = useMemo(() => serialise(format, tool), [format, tool])
  const problems = useMemo(() => lintTool(tool), [tool])
  const errors = problems.filter((p) => p.level === 'error').length
  const active = FORMATS.find((f) => f.id === format) ?? FORMATS[0]!

  const patch = (changes: Partial<Tool>) =>
    setTool((t) => ({ ...t, ...changes }))
  const patchParam = (key: string, changes: Partial<Parameter>) =>
    setTool((t) => ({
      ...t,
      parameters: t.parameters.map((p) =>
        p.key === key ? { ...p, ...changes } : p,
      ),
    }))

  function addParameter() {
    if (tool.parameters.length >= MAX_PARAMS) return
    const key = `n${nextKey}`
    setNextKey((n) => n + 1)
    patch({
      parameters: [
        ...tool.parameters,
        {
          key,
          name: '',
          type: 'string',
          description: '',
          required: false,
          choices: '',
        },
      ],
    })
    // Move focus to the new parameter's name once it renders.
    requestAnimationFrame(() =>
      document.getElementById(`${id}-${key}-name`)?.focus(),
    )
  }

  return (
    <div className="tool-cols">
      <section aria-labelledby={`${id}-tool`}>
        <h2 id={`${id}-tool`}>{s('toolTitle')}</h2>
        <p className="hint">{s('toolHint')}</p>
        <div className="tool-bar">
          <button
            type="button"
            className="button-outline small"
            onClick={() => setTool(SAMPLE_TOOL)}
          >
            {s('sample')}
          </button>
          <button
            type="button"
            className="button-outline small"
            onClick={() =>
              setTool({ name: '', description: '', parameters: [] })
            }
          >
            {s('clearAll')}
          </button>
        </div>
        <div className="field">
          <label htmlFor={`${id}-name`}>{s('name')}</label>
          <input
            id={`${id}-name`}
            className="mono"
            dir="ltr"
            spellCheck={false}
            autoComplete="off"
            maxLength={MAX.name}
            placeholder="search_orders"
            aria-describedby={`${id}-name-hint`}
            value={tool.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
          <p id={`${id}-name-hint`} className="hint">
            {s('nameHint')}
          </p>
        </div>
        <div className="field">
          <label htmlFor={`${id}-desc`}>{s('description')}</label>
          <textarea
            id={`${id}-desc`}
            dir="auto"
            rows={4}
            maxLength={MAX.description}
            aria-describedby={`${id}-desc-hint`}
            value={tool.description}
            onChange={(e) => patch({ description: e.target.value })}
          />
          <p id={`${id}-desc-hint`} className="hint">
            {s('descriptionHint')}
          </p>
        </div>

        <h3>{s('parameters')}</h3>
        {tool.parameters.length === 0 && (
          <p className="status">{s('noParameters')}</p>
        )}
        <ol className="tool-schema-params">
          {tool.parameters.map((p, index) => {
            const base = `${id}-${p.key}`
            const n = index + 1
            return (
              <li key={p.key}>
                <fieldset>
                  <legend>
                    {s('paramGroup', { n })}
                    {p.name.trim() && (
                      <>
                        {': '}
                        <code dir="ltr">{p.name.trim()}</code>
                      </>
                    )}
                  </legend>
                  <div className="tool-schema-row">
                    <div className="field">
                      <label htmlFor={`${base}-name`}>{s('paramName')}</label>
                      <input
                        id={`${base}-name`}
                        className="mono"
                        dir="ltr"
                        spellCheck={false}
                        autoComplete="off"
                        maxLength={MAX.name}
                        placeholder="customer_email"
                        value={p.name}
                        onChange={(e) =>
                          patchParam(p.key, { name: e.target.value })
                        }
                      />
                    </div>
                    <div className="field">
                      <label htmlFor={`${base}-type`}>{s('paramType')}</label>
                      <select
                        id={`${base}-type`}
                        value={p.type}
                        onChange={(e) =>
                          patchParam(p.key, {
                            type: e.target.value as ParamType,
                          })
                        }
                      >
                        {TYPES.map((type) => (
                          <option key={type} value={type}>
                            {typeLabel[type][locale]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor={`${base}-desc`}>
                      {s('paramDescription')}
                    </label>
                    <input
                      id={`${base}-desc`}
                      dir="auto"
                      maxLength={MAX.paramDescription}
                      value={p.description}
                      onChange={(e) =>
                        patchParam(p.key, { description: e.target.value })
                      }
                    />
                  </div>
                  {p.type !== 'boolean' && p.type !== 'object' && (
                    <div className="field">
                      <label htmlFor={`${base}-choices`}>{s('choices')}</label>
                      <input
                        id={`${base}-choices`}
                        className="mono"
                        dir="ltr"
                        maxLength={MAX.choices}
                        placeholder="pending, shipped, cancelled"
                        aria-describedby={`${base}-choices-hint`}
                        value={p.choices}
                        onChange={(e) =>
                          patchParam(p.key, { choices: e.target.value })
                        }
                      />
                      <p id={`${base}-choices-hint`} className="hint">
                        {s('choicesHint')}
                      </p>
                    </div>
                  )}
                  <div className="tool-bar">
                    <label className="check">
                      <input
                        type="checkbox"
                        checked={p.required}
                        onChange={(e) =>
                          patchParam(p.key, { required: e.target.checked })
                        }
                      />
                      <span>{s('required')}</span>
                    </label>
                    <button
                      type="button"
                      className="button-outline small"
                      onClick={() =>
                        patch({
                          parameters: tool.parameters.filter(
                            (x) => x.key !== p.key,
                          ),
                        })
                      }
                    >
                      {p.name.trim()
                        ? s('remove', { name: p.name.trim() })
                        : s('removeUnnamed', { n })}
                    </button>
                  </div>
                </fieldset>
              </li>
            )
          })}
        </ol>
        <div className="tool-bar">
          <button
            type="button"
            className="button secondary"
            onClick={addParameter}
            disabled={tool.parameters.length >= MAX_PARAMS}
          >
            {s('addParameter')}
          </button>
          <span className="hint">
            {s('maxParameters', { max: MAX_PARAMS })}
          </span>
        </div>
      </section>

      <div>
        <section aria-labelledby={`${id}-review`}>
          <h2 id={`${id}-review`}>{s('reviewTitle')}</h2>
          <div aria-live="polite">
            <p className={errors ? 'bad' : problems.length ? 'status' : 'ok'}>
              {errors
                ? s('reviewErrors', { count: errors })
                : problems.length
                  ? s('reviewOk')
                  : s('reviewClean')}
            </p>
            {problems.length > 0 && (
              <ul className="issue-list">
                {problems.map((p, i) => (
                  <li
                    key={`${p.code}-${i}`}
                    className={p.level === 'error' ? 'bad' : 'warn'}
                  >
                    <span className="visually-hidden">
                      {s(p.level === 'error' ? 'error' : 'warning')}:{' '}
                    </span>
                    {lintMessage(locale, p.code, p)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="tool-group" aria-labelledby={`${id}-def`}>
          <h2 id={`${id}-def`}>{s('definitionTitle')}</h2>
          <Segmented
            legend={s('format')}
            value={format}
            onChange={setFormat}
            options={FORMATS.map((f) => ({ value: f.id, label: f.label }))}
          />
          <p className="hint">{formatNote[format][locale]}</p>
          <textarea
            className="mono tool-schema-output"
            dir="ltr"
            readOnly
            spellCheck={false}
            aria-label={active.filename}
            value={output}
          />
          <div className="tool-bar">
            <CopyButton
              text={output}
              locale={locale}
              label={s('copyJson')}
              className="button-outline"
            />
            <button
              type="button"
              className="button"
              onClick={() =>
                downloadBlob(
                  new Blob([output], {
                    type: 'application/json;charset=utf-8',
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
    </div>
  )
}
