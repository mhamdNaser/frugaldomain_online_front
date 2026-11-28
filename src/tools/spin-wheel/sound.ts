// Short synthesized tick (no audio files to download). Created on first use, which is
// always inside a click/keypress, so browsers allow audio.
let ctx: AudioContext | null = null

export function tick(): void {
  try {
    ctx ??= new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 1400
    gain.gain.setValueAtTime(0.06, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.05)
  } catch {
    // audio unavailable: spinning works silently
  }
}
