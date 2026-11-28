/** Reading a user-chosen file as UTF-8 text, with a size cap and a binary check. */

export type TextFileResult =
  | { ok: true; text: string }
  | { ok: false; reason: 'tooLarge' | 'binary' | 'unreadable' }

/** A NUL byte in the first 8 KB almost always means a binary file. */
export function looksBinary(bytes: Uint8Array): boolean {
  const end = Math.min(bytes.length, 8192)
  for (let i = 0; i < end; i++) if (bytes[i] === 0) return true
  return false
}

export async function readTextFile(
  file: Blob,
  maxBytes: number,
): Promise<TextFileResult> {
  if (file.size > maxBytes) return { ok: false, reason: 'tooLarge' }
  let bytes: Uint8Array
  try {
    bytes = new Uint8Array(await file.arrayBuffer())
  } catch {
    return { ok: false, reason: 'unreadable' }
  }
  if (looksBinary(bytes)) return { ok: false, reason: 'binary' }
  try {
    // fatal: reject anything that is not valid UTF-8 instead of showing �.
    // ignoreBOM: keep a byte-order mark so it can be reported, not hidden.
    const text = new TextDecoder('utf-8', {
      fatal: true,
      ignoreBOM: true,
    }).decode(bytes)
    return { ok: true, text }
  } catch {
    return { ok: false, reason: 'binary' }
  }
}
