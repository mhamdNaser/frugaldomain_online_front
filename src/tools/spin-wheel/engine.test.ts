import { describe, expect, test } from 'vitest'
import {
  computeSlices,
  derivePick,
  entriesFingerprint,
  MAX_ENTRIES,
  MAX_LABEL,
  parseEntries,
  randomSeed,
  sha256Hex,
  targetRotation,
  type Entry,
} from './engine.ts'

const entries = (...labels: string[]): Entry[] =>
  labels.map((label, i) => ({ id: String(i), label, weight: 1 }))

describe('parseEntries', () => {
  test('one per line, trimmed, empties dropped', () => {
    expect(
      parseEntries('  Max \n\n Anna\n\t\nلينا ').map((e) => e.label),
    ).toEqual(['Max', 'Anna', 'لينا'])
  })

  test('caps label length and entry count', () => {
    const text = Array.from(
      { length: 150 },
      (_, i) => `${'x'.repeat(80)}${i}`,
    ).join('\n')
    const parsed = parseEntries(text)
    expect(parsed).toHaveLength(MAX_ENTRIES)
    expect(parsed[0]!.label).toHaveLength(MAX_LABEL)
  })
})

describe('computeSlices', () => {
  test('equal weights make equal slices covering the full circle', () => {
    const slices = computeSlices(entries('a', 'b', 'c', 'd'))
    expect(slices.map((s) => s.end - s.start)).toEqual([90, 90, 90, 90])
    expect(slices.at(-1)!.end).toBe(360)
  })

  test('weights change slice size proportionally', () => {
    const list = entries('a', 'b')
    list[1]!.weight = 3
    const [a, b] = computeSlices(list)
    expect(a!.end - a!.start).toBe(90)
    expect(b!.end - b!.start).toBe(270)
  })
})

describe('derivePick (verifiable fairness)', () => {
  test('same seed and entries always give the same winner (anyone can verify)', async () => {
    const seed = 'a'.repeat(64)
    const list = entries('Max', 'Anna', 'Lisa', 'Tom')
    const first = await derivePick(seed, list)
    const again = await derivePick(seed, list)
    expect(again).toEqual(first)
    expect(first.index).toBeGreaterThanOrEqual(0)
    expect(first.index).toBeLessThan(4)
    expect(first.offset).toBeGreaterThan(0.1)
    expect(first.offset).toBeLessThan(0.9)
  })

  test('changing the entries changes the derivation (result is bound to the list)', async () => {
    expect(await entriesFingerprint(entries('a', 'b'))).not.toBe(
      await entriesFingerprint(entries('a', 'c')),
    )
  })

  test('distribution follows weights and is unbiased (2000 seeds)', async () => {
    const list = entries('rare', 'common')
    list[1]!.weight = 3
    const counts = [0, 0]
    for (let i = 0; i < 2000; i++)
      counts[(await derivePick(randomSeed(), list)).index]!++
    // Expected 25% / 75%; allow generous statistical tolerance.
    expect(counts[0]! / 2000).toBeGreaterThan(0.2)
    expect(counts[0]! / 2000).toBeLessThan(0.3)
  })

  test('randomSeed is 32 random bytes as hex and differs each time', () => {
    const a = randomSeed()
    expect(a).toMatch(/^[0-9a-f]{64}$/)
    expect(randomSeed()).not.toBe(a)
  })

  test('sha256Hex matches a known vector', async () => {
    expect(await sha256Hex('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })
})

describe('targetRotation', () => {
  test('lands the pointer (top) inside the winning slice after several full turns', () => {
    const slices = computeSlices(entries('a', 'b', 'c', 'd'))
    for (const [index, offset] of [
      [0, 0.5],
      [2, 0.2],
      [3, 0.85],
    ] as const) {
      const rotation = targetRotation(37, slices[index]!, offset, 6)
      expect(rotation - 37).toBeGreaterThanOrEqual(6 * 360)
      // Angle of the wheel under the pointer after rotating clockwise by `rotation`.
      const under = (((360 - rotation) % 360) + 360) % 360
      expect(under).toBeGreaterThanOrEqual(slices[index]!.start)
      expect(under).toBeLessThan(slices[index]!.end)
    }
  })
})
