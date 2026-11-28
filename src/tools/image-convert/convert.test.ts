import { describe, expect, test } from 'vitest'
import {
  checkConvertFile,
  convertedName,
  MAX_FILE_BYTES,
  MAX_FILES,
  sizeChange,
  takeFiles,
} from './convert.ts'
import { jpeg, png } from './testImages.ts'

describe('checkConvertFile', () => {
  test('accepts the source format by content, whatever the name', async () => {
    const file = new File([jpeg(800, 600)], 'photo.png', { type: 'image/png' })
    expect(await checkConvertFile(file, 'image/jpeg')).toEqual({ ok: true })
  })

  test('names the real format when it is the wrong one', async () => {
    const file = new File([png(10, 10)], 'photo.jpg', { type: 'image/jpeg' })
    expect(await checkConvertFile(file, 'image/jpeg')).toEqual({
      ok: false,
      error: 'wrongType',
      detected: 'image/png',
    })
  })

  test('rejects non-images, oversized files and decompression bombs', async () => {
    expect(
      await checkConvertFile(new File(['<?php'], 'x.png'), 'image/png'),
    ).toEqual({ ok: false, error: 'unsupported' })
    const big = {
      size: MAX_FILE_BYTES + 1,
      arrayBuffer: () => Promise.reject(new Error('should not read')),
    } as Blob
    expect(await checkConvertFile(big, 'image/png')).toEqual({
      ok: false,
      error: 'tooLarge',
    })
    expect(
      await checkConvertFile(new Blob([png(20000, 20000)]), 'image/png'),
    ).toEqual({ ok: false, error: 'tooManyPixels' })
  })
})

test('convertedName swaps the extension', () => {
  expect(convertedName('Holiday.Photo.JPG', 'image/png')).toBe(
    'Holiday.Photo.png',
  )
  expect(convertedName('logo', 'image/webp')).toBe('logo.webp')
  expect(convertedName('.png', 'image/webp')).toBe('image.webp')
})

test('takeFiles enforces the file cap', () => {
  const files = Array.from({ length: 5 }, (_, i) => i)
  expect(takeFiles(MAX_FILES - 2, files)).toEqual({
    accepted: [0, 1],
    dropped: 3,
  })
  expect(takeFiles(0, files).dropped).toBe(0)
})

test('sizeChange', () => {
  expect(sizeChange(1000, 250)).toBe(-75)
  expect(sizeChange(1000, 3000)).toBe(200)
  expect(sizeChange(0, 10)).toBe(0)
})
