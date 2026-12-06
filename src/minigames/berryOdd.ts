import { BERRY_ODD_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

// 草莓顏色以亮度調整；奇怪的那顆只差一點點
const berry = (light: number) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 58C18 52 7 39 8 27q2-12 24-10q22-2 24 10c1 12-10 25-24 31Z" fill="hsl(12 75% ${light}%)"/>
  <path d="M18 17l9-3-2-9 7 6 7-6-2 9 9 3q-14 8-28 0Z" fill="#6fae52"/></g>
  <g fill="#5a3418"><circle cx="25" cy="34" r="2.5"/><circle cx="39" cy="34" r="2.5"/></g>
  <path d="M28 41q4 4 8 0" fill="none" stroke="#5a3418" stroke-width="2" stroke-linecap="round"/></svg>`

export const berryOdd: MiniGameModule = {
  hint: '一堆草莓裡有一顆顏色特別不同！趕快點出來，越到後面草莓越多、顏色差越小。點錯會扣時間。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>找到數量</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad"><div class="pick-grid" data-id="grid" role="group" aria-label="草莓堆"></div>
        <p class="pick-status" data-id="status" aria-live="polite">點出顏色不一樣的草莓就開始計時</p></div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const grid = find('grid')

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let found = 0
      let odd = 0
      let timer: number | undefined
      let endAt = 0

      const score = () => Math.min(100, Math.floor((found / P.goalCount) * 100))
      const timeLeft = () => Math.max(0, endAt - performance.now())
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${found}/${P.goalCount}`
      }

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: found >= P.goalCount, score: score() })
      }

      const build = () => {
        const size = Math.min(P.maxSize, P.startSize + Math.floor(found / P.growEvery))
        const diff = Math.max(P.minDiff, P.startDiff - found * P.diffStep)
        odd = Math.floor(Math.random() * size * size)
        const base = 52
        const oddLight = base + (Math.random() < 0.5 ? diff : -diff)
        grid.style.setProperty('--columns', String(size))
        grid.innerHTML = Array.from(
          { length: size * size },
          (_, i) => `<button type="button" class="pick-cell berry-cell" data-i="${i}" aria-label="草莓">${berry(i === odd ? oddLight : base)}</button>`,
        ).join('')
      }

      const onTap = (e: MouseEvent, allowed: boolean) => {
          const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]')
          if (!button || !allowed) return
          const good = Number(button.dataset.i) === odd
          if (timer === undefined) {
            if (!good) return
            endAt = performance.now() + P.durationMs
            timer = window.setInterval(() => {
              find('time').textContent = `${(timeLeft() / 1000).toFixed(1)} 秒`
              if (timeLeft() === 0) finish()
            }, 100)
          }
          if (good) {
            found++
            find('status').textContent = '找到了！'
            draw()
            if (found >= P.goalCount) return finish()
            build()
          } else {
            endAt -= P.penaltyMs
            void button.offsetWidth
            button.classList.add('is-bad')
            find('status').textContent = `不是這顆！扣 ${P.penaltyMs / 1000} 秒`
          }
      }
      // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
      grid.addEventListener('pointerdown', (e) => onTap(e, e.button === 0), options)
      grid.addEventListener('click', (e) => onTap(e, e.detail === 0), options)
      grid.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      signal.addEventListener('abort', finish, options)
      find('time').textContent = `${(P.durationMs / 1000).toFixed(1)} 秒`
      draw()
      build()
    })
  },
}
