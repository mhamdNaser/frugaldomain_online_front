import {
  checkImageFile,
  MAX_PIXELS,
  type ImageMime,
} from '../image-compressor/imageFile.ts'

export type { ImageMime }

export const MAX_FILES = 20
export const MAX_FILE_BYTES = 20 * 1024 * 1024
export { MAX_PIXELS }

export const FORMAT_NAME: Record<ImageMime, string> = {
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
}

const EXTENSION: Record<ImageMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

export type FileCheck =
  | { ok: true }
  | {
      ok: false
      error: 'tooLarge' | 'tooManyPixels' | 'unsupported' | 'wrongType'
      /** The real format when it is an image of another supported type. */
      detected?: ImageMime
    }

/** Check by content (magic bytes and header size), never by name or browser MIME. */
export async function checkConvertFile(
  file: Blob,
  from: ImageMime,
): Promise<FileCheck> {
  if (file.size > MAX_FILE_BYTES) return { ok: false, error: 'tooLarge' }
  const check = await checkImageFile(file)
  if (!check.ok) return { ok: false, error: check.error }
  if (check.mime !== from)
    return { ok: false, error: 'wrongType', detected: check.mime }
  return { ok: true }
}

/** "holiday.photo.JPG" → "holiday.photo.png". */
export function convertedName(original: string, to: ImageMime): string {
  const base = original.replace(/\.[^./\\]*$/, '') || 'image'
  return `${base}.${EXTENSION[to]}`
}

/** Percentage change in size, negative when the output is smaller. */
export const sizeChange = (before: number, after: number) =>
  before > 0 ? Math.round((after / before - 1) * 100) : 0

/** Keep only as many new files as still fit under the cap. */
export function takeFiles<T>(
  existing: number,
  incoming: readonly T[],
): { accepted: T[]; dropped: number } {
  const room = Math.max(0, MAX_FILES - existing)
  return {
    accepted: incoming.slice(0, room),
    dropped: Math.max(0, incoming.length - room),
  }
}
