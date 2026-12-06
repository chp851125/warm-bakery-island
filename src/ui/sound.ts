import { getState } from '../core/state'

// 用 Web Audio 合成簡單音效，不引用任何音檔
let ctx: AudioContext | null = null

function tone(freq: number, start: number, length: number, volume = 0.08): void {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  const t = ctx.currentTime + start
  gain.gain.setValueAtTime(volume, t)
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(t)
  osc.stop(t + length)
}

function ready(): boolean {
  if (!getState().sound) return false
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    return true
  } catch {
    return false
  }
}

// 獲得獎勵的上行三音
export function playChime(): void {
  if (!ready()) return
  tone(660, 0, 0.15)
  tone(880, 0.1, 0.15)
  tone(1100, 0.2, 0.3)
}

export function initSound(): void {
  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.btn, .chip, .spot, .star-btn')) return
    if (ready()) tone(520, 0, 0.08)
  })
}
