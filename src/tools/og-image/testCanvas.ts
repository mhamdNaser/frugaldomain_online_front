/**
 * A recording stand-in for a 2D canvas context (jsdom has none). Text width
 * is 10 units per character, so wrapping is predictable.
 */
export interface Call {
  method: string
  args: unknown[]
  /** Context state at the moment of the call. */
  state: {
    direction: string
    textAlign: string
    fillStyle: unknown
    font: string
  }
}

export function fakeCanvas() {
  const calls: Call[] = []
  const ctx: Record<string, unknown> = {
    direction: 'inherit',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    fillStyle: '#000',
    strokeStyle: '#000',
    font: '10px sans-serif',
    lineWidth: 1,
  }
  const record =
    (method: string) =>
    (...args: unknown[]) => {
      calls.push({
        method,
        args,
        state: {
          direction: ctx.direction as string,
          textAlign: ctx.textAlign as string,
          fillStyle: ctx.fillStyle,
          font: ctx.font as string,
        },
      })
    }
  for (const method of [
    'fillRect',
    'clearRect',
    'beginPath',
    'moveTo',
    'lineTo',
    'stroke',
    'fill',
    'arc',
    'arcTo',
    'closePath',
    'save',
    'restore',
    'drawImage',
    'fillText',
    'setTransform',
    'clip',
  ])
    ctx[method] = record(method)
  ctx.measureText = (text: string) => ({
    width: Array.from(text).length * 10,
    actualBoundingBoxAscent: 8,
    actualBoundingBoxDescent: 2,
    actualBoundingBoxLeft: 0,
    actualBoundingBoxRight: Array.from(text).length * 10,
  })
  ctx.createLinearGradient = () => ({ addColorStop() {} })
  const canvas = {
    width: 0,
    height: 0,
    getContext: () => ctx,
  } as unknown as HTMLCanvasElement
  return { canvas, ctx, calls }
}
