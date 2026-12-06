import { PEACH_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const peachArt = (size: number) => `<svg viewBox="0 0 48 48" style="width:auto;height:${size}%" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M25 11q6-8 14-4q-4 8-14 4Z" fill="#6fae52"/>
  <path d="M24 12c-10-4-20 4-18 18c2 10 10 16 18 16s16-6 18-16c2-14-8-22-18-18Z" fill="#f9b4a0"/>
  <path d="M24 12q-5 14 0 34" fill="none" stroke-width="2" opacity=".5"/>
  <g stroke="none"><circle cx="16" cy="29" r="2.5" fill="#5a3418"/><circle cx="32" cy="29" r="2.5" fill="#5a3418"/>
  <circle cx="11" cy="35" r="3.2" fill="#e87d5a" opacity=".6"/><circle cx="37" cy="35" r="3.2" fill="#e87d5a" opacity=".6"/></g>
  <path d="M20 35q4 4 8 0" fill="none" stroke-width="2"/></g></svg>`

export const peachPick: MiniGameModule = {
  hint: '三顆蜜桃中，點最大的那一顆！越到後面大小越接近，要看仔細。每回合有時間限制。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>挑對次數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>回合</span><b data-id="round"></b><progress data-id="time" max="100" value="100"></progress></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:3" data-id="peaches" role="group" aria-label="蜜桃"></div>
        <p class="pick-status" data-id="status" aria-live="polite"></p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const grid = find('peaches')

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let correct = 0
      let biggest = 0
      let open = false
      let timer: number | undefined
      let frame = 0

      const score = () => Math.min(100, Math.floor((correct / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${correct}/${P.goalCount}`
        find('round').textContent = `${Math.min(round + 1, P.rounds)}/${P.rounds}`
      }
      const finish = () => {
        clearTimeout(timer)
        cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: correct >= P.goalCount, score: score() })
      }
      const next = () => {
        if (round >= P.rounds || correct >= P.goalCount) return finish()
        const gap = Math.max(P.minGap, P.startGap - round * 1.6)
        const sizes = [P.baseSize + gap * 2, P.baseSize + gap, P.baseSize].sort(() => Math.random() - 0.5)
        biggest = sizes.indexOf(Math.max(...sizes))
        grid.innerHTML = sizes.map((s, i) => `<button type="button" class="pick-cell peach-cell" data-i="${i}" aria-label="蜜桃">${peachArt(s)}</button>`).join('')
        find('status').textContent = '哪一顆最大？'
        open = true
        draw()
        const begin = performance.now()
        const tick = (now: number) => {
          find<HTMLProgressElement>('time').value = Math.max(0, 100 - ((now - begin) / P.roundMs) * 100)
          if (open) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        timer = window.setTimeout(() => answer(-1), P.roundMs)
      }
      const answer = (i: number) => {
        if (!open) return
        open = false
        clearTimeout(timer)
        cancelAnimationFrame(frame)
        const good = i === biggest
        if (good) correct++
        grid.querySelectorAll('.pick-cell')[biggest]?.classList.add('is-good')
        if (!good && i >= 0) grid.querySelectorAll('.pick-cell')[i].classList.add('is-bad')
        find('status').textContent = good ? '沒錯，就是最大的！' : i < 0 ? '時間到了！' : '再看仔細一點！'
        round++
        draw()
        timer = window.setTimeout(next, 700)
      }

      grid.addEventListener('click', (e) => {
        const button = (e.target as HTMLElement).closest<HTMLButtonElement>('.pick-cell')
        if (button) answer(Number(button.dataset.i))
      }, options)
      signal.addEventListener('abort', finish, options)
      next()
    })
  },
}
