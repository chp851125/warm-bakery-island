import { APPLE_PICK_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const appleArt = (ripe: boolean) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 12q-4-6 2-8" fill="none"/><path d="M26 11q8-5 12 1q-7 4-12-1Z" fill="#6fae52"/>
  <path d="M24 14c-6-4-18-2-18 12c0 10 8 18 14 18c2 0 3-1 4-1s2 1 4 1c6 0 14-8 14-18c0-14-12-16-18-12Z" fill="${ripe ? '#e87d5a' : '#a8d880'}"/>
  <g stroke="none"><circle cx="17" cy="29" r="2.5" fill="#5a3418"/><circle cx="31" cy="29" r="2.5" fill="#5a3418"/></g>
  <path d="M20 35q4 4 8 0" fill="none" stroke-width="2"/></g></svg>`

export const applePick: MiniGameModule = {
  hint: '果樹上冒出蘋果！快點掉紅色的熟蘋果，綠色的還沒熟，點到會被扣分喔。摘夠數量就成功。',
  start({ root, signal }) {
    const cells = P.columns * P.rows
    root.innerHTML = `
      <div class="game-bar"><span>摘到蘋果</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩下</span><b data-id="left"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${P.columns}" data-id="grid" role="group" aria-label="蘋果樹">
          ${Array.from({ length: cells }, (_, i) => `<button type="button" class="pick-cell" data-i="${i}" aria-label="樹葉"></button>`).join('')}
        </div>
        <p class="pick-status" data-id="status" aria-live="polite"></p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.pick-cell')]

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const kind: (null | 'ripe' | 'green')[] = Array(cells).fill(null)
      const hide: number[] = []
      let appeared = 0
      let caught = 0
      let spawn: number | undefined

      const score = () => Math.min(100, Math.floor((caught / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${caught}/${P.goalCount}`
        find('left').textContent = `${P.appears - appeared}`
      }
      const clear = (i: number) => {
        kind[i] = null
        buttons[i].innerHTML = ''
        buttons[i].classList.remove('is-good', 'is-bad')
      }
      const finish = () => {
        clearInterval(spawn)
        hide.forEach(clearTimeout)
        listeners.abort()
        resolve({ success: caught >= P.goalCount, score: score() })
      }

      const pop = () => {
        if (appeared >= P.appears) {
          // 等最後一顆消失再結束
          if (kind.every((k) => k === null)) finish()
          return
        }
        const free = kind.flatMap((k, i) => (k === null ? [i] : []))
        if (!free.length) return
        const i = free[Math.floor(Math.random() * free.length)]
        kind[i] = Math.random() < P.greenChance ? 'green' : 'ripe'
        buttons[i].innerHTML = appleArt(kind[i] === 'ripe')
        appeared++
        draw()
        hide.push(window.setTimeout(() => clear(i), P.showMs))
      }

      find('grid').addEventListener(
        'click',
        (e) => {
          const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.pick-cell')
          if (!button) return
          const i = Number(button.dataset.i)
          const k = kind[i]
          if (!k) return
          kind[i] = null
          if (k === 'ripe') {
            caught++
            find('status').textContent = '摘到了！'
          } else {
            caught = Math.max(0, caught - 1)
            find('status').textContent = '那顆還是綠的！'
          }
          button.classList.add(k === 'ripe' ? 'is-good' : 'is-bad')
          hide.push(window.setTimeout(() => clear(i), 250))
          if (caught >= P.goalCount) hide.push(window.setTimeout(finish, 300))
          draw()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      find('status').textContent = '準備好，蘋果要冒出來了！'
      draw()
      spawn = window.setInterval(pop, P.intervalMs)
    })
  },
}
