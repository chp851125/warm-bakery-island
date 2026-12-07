import { getState, subscribe } from '../core/state'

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

// ---- 背景音樂：原創旋律，Web Audio 即時合成（C 大調五聲音階，柔和music-box 音色）----
const BGM_VOLUME = 0.22 // 主音量，刻意很小聲
const BAR = 3 // 每小節秒數
// 和弦進行（根音、和弦音）：C – Am – F – G
const CHORDS: { root: number; notes: number[] }[] = [
  { root: 65.41, notes: [261.63, 329.63, 392.0] },
  { root: 55.0, notes: [220.0, 261.63, 329.63] },
  { root: 87.31, notes: [349.23, 440.0, 523.25] },
  { root: 98.0, notes: [392.0, 493.88, 587.33] },
]
// 旋律（每小節 8 個八分音符；0 為休止）
const MELODY: number[][] = [
  [659.25, 0, 783.99, 0, 880, 783.99, 0, 659.25],
  [587.33, 0, 659.25, 0, 523.25, 0, 0, 0],
  [698.46, 0, 659.25, 0, 587.33, 0, 523.25, 0],
  [587.33, 0, 783.99, 0, 659.25, 0, 0, 0],
]
let bgmGain: GainNode | null = null
let bgmBar = 0
let bgmNext = 0
let bgmTimer = 0
let bgmOn = false

function bgmNote(freq: number, start: number, length: number, volume: number, type: OscillatorType = 'sine'): void {
  if (!ctx || !bgmGain) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, start)
  g.gain.linearRampToValueAtTime(volume, start + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(g).connect(bgmGain)
  osc.start(start)
  osc.stop(start + length + 0.05)
}

function scheduleBgm(): void {
  if (!ctx || !bgmOn) return
  // 永遠預排 2 小節，計時器被暫停也不會斷音
  while (bgmNext < ctx.currentTime + BAR * 2) {
    const i = bgmBar % 4
    const c = CHORDS[i]
    const step = BAR / 8
    bgmNote(c.root, bgmNext, BAR * 0.9, 0.5, 'triangle')
    c.notes.forEach((f, k) => bgmNote(f, bgmNext + step * (k * 2 + 1), step * 3, 0.16))
    MELODY[i].forEach((f, k) => {
      if (f) bgmNote(f, bgmNext + step * k, step * 2.6, 0.3)
    })
    bgmNext += BAR
    bgmBar++
  }
}

function syncBgm(): void {
  const want = getState().sound
  if (want && !bgmOn && ready()) {
    if (!ctx) return
    if (!bgmGain) {
      bgmGain = ctx.createGain()
      bgmGain.gain.value = BGM_VOLUME
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 2200
      bgmGain.connect(lp).connect(ctx.destination)
    }
    bgmOn = true
    bgmNext = ctx.currentTime + 0.1
    scheduleBgm()
    bgmTimer = window.setInterval(scheduleBgm, 1000)
  } else if (!want && bgmOn) {
    bgmOn = false
    window.clearInterval(bgmTimer)
    // 淡出並丟棄已排程的音符
    if (bgmGain) {
      bgmGain.disconnect()
      bgmGain = null
    }
  }
}

export function initSound(): void {
  document.addEventListener('click', (e) => {
    if (!(e.target as Element).closest('.btn, .chip, .spot, .star-btn')) return
    if (ready()) tone(520, 0, 0.08)
  })
  // 瀏覽器規定要使用者互動後才能出聲：第一次點擊／按鍵時啟動
  const unlock = () => {
    document.removeEventListener('pointerdown', unlock)
    document.removeEventListener('keydown', unlock)
    syncBgm()
    subscribe(syncBgm)
  }
  document.addEventListener('pointerdown', unlock)
  document.addEventListener('keydown', unlock)
  // 分頁切到背景時暫停，回來再繼續
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !bgmOn) return
    if (document.hidden) void ctx.suspend()
    else void ctx.resume()
  })
}
