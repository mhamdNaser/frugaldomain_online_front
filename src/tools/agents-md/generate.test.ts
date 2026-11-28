import { expect, test } from 'vitest'
import {
  buildAgentsMd,
  buildClaudeMd,
  buildCopilotInstructions,
  buildCursorRules,
  FORMATS,
  PRESETS,
  type Answers,
} from './generate.ts'

const preset = PRESETS['laravel-react']

test('AGENTS.md carries the facts in order', () => {
  const md = buildAgentsMd(preset)
  expect(md.startsWith('# Acme Platform\n')).toBe(true)
  expect(md).toContain('**Stack:** Laravel · React · Tailwind CSS · MySQL')
  expect(md).toContain(
    'The package manager is **npm** - do not use another one.',
  )
  expect(md).toContain('# Run the tests\nphp artisan test')
  expect(md).toContain('## Layout\n\n```\napi/')
  expect(md).toContain('- Never commit secrets or .env files')
  expect(md).toContain(
    "- The API is versioned: do not change an existing endpoint's response shape.",
  )
  expect(md).toContain('## Before you say a change is done')
  expect(md.indexOf('## Commands')).toBeLessThan(md.indexOf('## Layout'))
  expect(md.indexOf('## Layout')).toBeLessThan(md.indexOf('## House rules'))
})

test('empty fields are left out', () => {
  const md = buildAgentsMd(PRESETS.blank)
  expect(md.startsWith('# Project\n')).toBe(true)
  expect(md).not.toContain('## Commands')
  expect(md).not.toContain('## Layout')
  expect(md).not.toContain('**Stack:**')
  expect(md).toContain('## House rules')
})

test('single-line fields cannot inject Markdown structure', () => {
  const answers: Answers = {
    ...PRESETS.blank,
    project: 'Demo\n## Injected',
    commands: { test: 'npm test\n## Oops' },
  }
  const md = buildAgentsMd(answers)
  expect(md).toContain('# Demo ## Injected\n')
  expect(md).toContain('npm test ## Oops')
  expect(md).not.toMatch(/^## Injected/m)
})

test('CLAUDE.md, Cursor and Copilot variants', () => {
  expect(buildClaudeMd(preset)).toContain('## Working here')
  const cursor = buildCursorRules(preset)
  expect(cursor).toContain(
    'Commands:\n  install: composer install && npm install',
  )
  expect(cursor).toContain('Rules:\n  - ')
  expect(cursor.trimEnd().endsWith('follow them.')).toBe(true)
  expect(buildCopilotInstructions(preset)).toMatch(
    /^# Acme Platform - Copilot instructions/,
  )
  expect(buildCopilotInstructions(PRESETS.blank)).toMatch(
    /^# Copilot instructions/,
  )
})

test('every format has a file name and builds', () => {
  expect(FORMATS.map((f) => f.filename)).toEqual([
    'AGENTS.md',
    'CLAUDE.md',
    '.cursorrules',
    'copilot-instructions.md',
  ])
  for (const f of FORMATS)
    for (const p of Object.values(PRESETS))
      expect(f.build(p).length).toBeGreaterThan(20)
})
