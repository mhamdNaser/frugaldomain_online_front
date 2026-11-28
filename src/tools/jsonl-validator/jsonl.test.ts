import { describe, expect, test } from 'vitest'
import { cleanJsonl, inspectJsonl, JSONL_SAMPLE } from './jsonl.ts'
import { looksBinary, readTextFile } from './textFile.ts'
import { estimateTokens } from './tokens.ts'

const chat = (...turns: [string, string][]) =>
  JSON.stringify({
    messages: turns.map(([role, content]) => ({ role, content })),
  })

const codes = (issues: { code: string }[]) => issues.map((i) => i.code)

describe('inspectJsonl', () => {
  test('the sample: 5 examples, 2 invalid, 1 duplicate, keeps line numbers', () => {
    const { lines, summary } = inspectJsonl(JSONL_SAMPLE)
    expect(summary.examples).toBe(5)
    expect(summary.invalid).toBe(2)
    expect(summary.duplicates).toBe(1)
    expect(summary.dominantFormat).toBe('chat')
    expect(lines[2]!.duplicateOf).toBe(1)
    expect(codes(lines[3]!.errors)).toContain('noAssistant')
    expect(codes(lines[3]!.warnings)).toContain('repeatedRole')
    expect(codes(lines[4]!.errors)).toEqual(['invalidJson'])
    expect(summary.roles.user).toBe(5)
  })

  test('blank lines are skipped but numbering follows the file', () => {
    const text = `\n${chat(['user', 'Hello there, how are you?'], ['assistant', 'Fine, thanks for asking, and you?'])}\n\n[1]`
    const { lines } = inspectJsonl(text)
    expect(lines.map((l) => l.number)).toEqual([2, 4])
    expect(codes(lines[1]!.errors)).toEqual(['notObject'])
  })

  test('roles and content problems', () => {
    const line = JSON.stringify({
      messages: [
        { role: 'assistant', content: 'hi' },
        { role: 'robot', content: '' },
        { content: 'x' },
        { role: 'tool', content: { a: 1 } },
        'nope',
      ],
    })
    const [entry] = inspectJsonl(line).lines
    expect(codes(entry!.errors)).toEqual(
      expect.arrayContaining([
        'unknownRole',
        'emptyContent',
        'noRole',
        'messageNotObject',
      ]),
    )
    expect(codes(entry!.warnings)).toEqual(
      expect.arrayContaining([
        'limitedRole',
        'nonTextContent',
        'badFirstRole',
        'notEndAssistant',
      ]),
    )
  })

  test('empty messages, prompt/completion and unknown formats', () => {
    const { lines } = inspectJsonl(
      ['{"messages":[]}', '{"prompt":"","completion":"ok"}', '{"foo":1}'].join(
        '\n',
      ),
    )
    expect(codes(lines[0]!.errors)).toEqual(['messagesEmpty'])
    expect(codes(lines[1]!.errors)).toEqual(['promptEmpty'])
    expect(codes(lines[1]!.warnings)).toContain('legacyFormat')
    expect(codes(lines[2]!.errors)).toEqual(['unknownFormat'])
  })

  test('context limit: over is an error, near is a warning, bad limits fall back', () => {
    const long = chat(['user', 'word '.repeat(400)], ['assistant', 'ok'])
    expect(codes(inspectJsonl(long, 100).lines[0]!.errors)).toContain(
      'overLimit',
    )
    const tokens = inspectJsonl(long).lines[0]!.tokens
    expect(
      codes(inspectJsonl(long, Math.ceil(tokens / 0.8)).lines[0]!.warnings),
    ).toContain('nearLimit')
    expect(inspectJsonl(long, Number.NaN).lines[0]!.errors).toEqual([])
  })
})

describe('cleanJsonl', () => {
  test('drops invalid and duplicate lines, re-serialised with a final newline', () => {
    const { lines } = inspectJsonl(JSONL_SAMPLE)
    const out = cleanJsonl(lines, { dropInvalid: true, dropDuplicates: true })
    const kept = out.trimEnd().split('\n')
    expect(kept).toHaveLength(2)
    expect(out.endsWith('\n')).toBe(true)
    for (const line of kept) expect(() => JSON.parse(line)).not.toThrow()
    expect(
      cleanJsonl(lines, { dropInvalid: false, dropDuplicates: false })
        .trimEnd()
        .split('\n'),
    ).toHaveLength(5)
    expect(cleanJsonl([], { dropInvalid: true, dropDuplicates: true })).toBe('')
  })
})

describe('tokens and files', () => {
  test('token estimate: blank is 0, Arabic costs more per character than English', () => {
    expect(estimateTokens('   ')).toBe(0)
    expect(estimateTokens('a')).toBe(1)
    const en = estimateTokens('the quick brown fox jumps over the lazy dog')
    const ar = estimateTokens('الثعلب البني السريع يقفز فوق الكلب الكسول')
    expect(en).toBeGreaterThan(5)
    expect(ar).toBeGreaterThan(en)
  })

  test('binary and oversized files are rejected; UTF-8 text with a BOM is kept', async () => {
    expect(looksBinary(new Uint8Array([65, 0, 66]))).toBe(true)
    expect(
      await readTextFile(new Blob([new Uint8Array([0x89, 0x50, 0, 0])]), 100),
    ).toEqual({ ok: false, reason: 'binary' })
    expect(await readTextFile(new Blob(['x'.repeat(11)]), 10)).toEqual({
      ok: false,
      reason: 'tooLarge',
    })
    expect(
      await readTextFile(new Blob([new Uint8Array([0xff, 0xfe, 0x41])]), 100),
    ).toEqual({ ok: false, reason: 'binary' })
    const ok = await readTextFile(new Blob(['\uFEFF{"a":1}']), 100)
    expect(ok).toEqual({ ok: true, text: '\uFEFF{"a":1}' })
  })
})
