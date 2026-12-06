// 全域暫停：小遊戲離開確認時凍結計時器、動畫迴圈與 performance.now，繼續後無縫接上
const realNow = performance.now.bind(performance)
const realSetTimeout = window.setTimeout.bind(window)
const realClearTimeout = window.clearTimeout.bind(window)
const realRaf = window.requestAnimationFrame.bind(window)
const realCancelRaf = window.cancelAnimationFrame.bind(window)

let paused = false
let pausedAt = 0
let offset = 0 // 累積暫停的時間，讓 performance.now 與 rAF 時間戳看起來沒中斷

interface Timer {
  fn: (...args: unknown[]) => void
  args: unknown[]
  ms: number
  repeat: boolean
  remaining: number
  start: number
  real: number
}
const timers = new Map<number, Timer>()
interface Frame {
  cb: FrameRequestCallback
  real: number
}
const frames = new Map<number, Frame>()
let nextId = 1

function arm(id: number, t: Timer): void {
  t.start = realNow()
  t.real = realSetTimeout(() => {
    if (t.repeat) {
      t.remaining = t.ms
      arm(id, t)
    } else timers.delete(id)
    t.fn(...t.args)
  }, t.remaining)
}

function requestFrame(id: number, f: Frame): void {
  f.real = realRaf((ts) => {
    if (paused) return // 暫停中：等繼續時再重新排程
    frames.delete(id)
    f.cb(ts - offset)
  })
}

export function installPause(): void {
  const set = (repeat: boolean) => (fn: TimerHandler, ms = 0, ...args: unknown[]): number => {
    const id = nextId++
    const t: Timer = { fn: fn as Timer['fn'], args, ms, repeat, remaining: ms, start: 0, real: 0 }
    timers.set(id, t)
    if (!paused) arm(id, t)
    return id
  }
  const clear = (id?: number) => {
    const t = id === undefined ? undefined : timers.get(id)
    if (!t) return
    realClearTimeout(t.real)
    timers.delete(id!)
  }
  window.setTimeout = set(false) as unknown as typeof window.setTimeout
  window.setInterval = set(true) as unknown as typeof window.setInterval
  window.clearTimeout = clear as typeof window.clearTimeout
  window.clearInterval = clear as typeof window.clearInterval
  window.requestAnimationFrame = (cb) => {
    const id = nextId++
    const f: Frame = { cb, real: 0 }
    frames.set(id, f)
    if (!paused) requestFrame(id, f)
    return id
  }
  window.cancelAnimationFrame = (id) => {
    const f = frames.get(id)
    if (!f) return
    realCancelRaf(f.real)
    frames.delete(id)
  }
  performance.now = () => (paused ? pausedAt : realNow()) - offset
}

export function setPaused(value: boolean): void {
  if (value === paused) return
  if (value) {
    paused = true
    pausedAt = realNow()
    for (const t of timers.values()) {
      realClearTimeout(t.real)
      t.remaining = Math.max(0, t.remaining - (pausedAt - t.start))
    }
    for (const f of frames.values()) realCancelRaf(f.real)
    document.documentElement.classList.add('is-paused')
  } else {
    offset += realNow() - pausedAt
    paused = false
    document.documentElement.classList.remove('is-paused')
    for (const [id, t] of timers) arm(id, t)
    for (const [id, f] of frames) requestFrame(id, f)
  }
}
