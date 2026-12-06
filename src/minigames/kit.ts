// 輕量小遊戲骨架：統一處理進度條、倒數、動畫迴圈、達標即結束與中途離開
import type { MiniGameModule, MiniGameResult } from './types'

export interface Kit {
  area: HTMLElement // 遊戲區（內容由各遊戲自己畫）
  signal: AbortSignal // 結束時觸發，用來自動移除事件
  readonly value: number
  set(n: number): void // 設定進度（可為小數）；達標立刻結束
  add(n?: number): void
  status(text: string): void
  after(ms: number, fn: () => void): void // 結束時自動清除
  tick(fn: (dt: number, elapsed: number) => void): void // 每個畫面更新呼叫一次，dt 單位為秒
  rel(e: PointerEvent): [number, number] // 指標在遊戲區內的位置（0–100%）
  finish(): void
}

export interface KitOptions {
  hint: string
  label: string // 進度條名稱
  goal: number
  timeMs?: number // 有值就顯示倒數，時間到結束
  unit?: string // 進度數字的單位，例如「秒」
  build: (k: Kit) => void
}

const MAX_FRAME_MS = 50

export function kit({ hint, label, goal, timeMs, unit = '', build }: KitOptions): MiniGameModule {
  return {
    hint,
    start({ root, signal }) {
      root.innerHTML = `
        <div class="game-bar"><span>${label}</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
        ${timeMs ? '<div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>' : ''}
        <div class="kit-pad" data-id="area" tabindex="0"></div>
        <p class="pick-status" data-id="status" aria-live="polite"></p>
      `
      const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
      const area = find('area')
      return new Promise<MiniGameResult>((resolve) => {
        const listeners = new AbortController()
        const timers = new Set<number>()
        const ticks: ((dt: number, elapsed: number) => void)[] = []
        let value = 0
        let elapsed = 0
        let ended = false
        let frame = 0
        let last = 0

        const score = () => Math.min(100, Math.floor((value / goal) * 100))
        const draw = () => {
          find<HTMLProgressElement>('progress').value = score()
          find('count').textContent = `${Math.min(goal, Math.floor(value * 10) / 10)}/${goal}${unit}`
          if (timeMs) find('time').textContent = `${(Math.max(0, timeMs - elapsed) / 1000).toFixed(1)} 秒`
        }
        const finish = () => {
          if (ended) return
          ended = true
          cancelAnimationFrame(frame)
          timers.forEach(clearTimeout)
          listeners.abort()
          resolve({ success: value >= goal, score: score() })
        }
        const k: Kit = {
          area,
          signal: listeners.signal,
          get value() {
            return value
          },
          set(n) {
            value = Math.max(0, n)
            draw()
            if (value >= goal) timers.add(window.setTimeout(finish, 350))
          },
          add: (n = 1) => k.set(value + n),
          status: (text) => (find('status').textContent = text),
          after(ms, fn) {
            const id = window.setTimeout(() => {
              timers.delete(id)
              if (!ended) fn()
            }, ms)
            timers.add(id)
          },
          tick: (fn) => void ticks.push(fn),
          rel(e) {
            const r = area.getBoundingClientRect()
            return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]
          },
          finish,
        }
        const loop = (now: number) => {
          if (ended) return
          const dt = Math.min(MAX_FRAME_MS, now - (last || now))
          last = now
          elapsed += dt
          for (const fn of ticks) fn(dt / 1000, elapsed)
          if (timeMs && elapsed >= timeMs) return finish()
          if (timeMs) draw()
          frame = requestAnimationFrame(loop)
        }
        signal.addEventListener('abort', finish, { signal: listeners.signal })
        build(k)
        draw()
        frame = requestAnimationFrame(loop)
      })
    },
  }
}

// 在遊戲區內建立一個絕對定位的元素，位置以百分比表示
export function sprite(area: HTMLElement, html: string, cls = ''): HTMLElement {
  const el = document.createElement('div')
  el.className = `kit-sprite ${cls}`
  el.innerHTML = html
  area.append(el)
  return el
}

export const place = (el: HTMLElement, x: number, y: number) => {
  el.style.left = `${x}%`
  el.style.top = `${y}%`
}

export const svg = (body: string, vb = '0 0 48 48') =>
  `<svg viewBox="${vb}" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

export const shuffle = <T>(list: readonly T[]): T[] => [...list].sort(() => Math.random() - 0.5)
export const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]
