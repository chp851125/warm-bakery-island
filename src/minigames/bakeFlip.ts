import { BAKE_FLIP_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const bun = (golden: boolean) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 12c16 0 27 11 27 23 0 13-12 18-27 18S5 48 5 35c0-12 11-23 27-23Z" fill="${golden ? '#f0a95b' : '#fbe3b0'}"/>
  <g stroke="none"><circle cx="25" cy="33" r="2.8" fill="#5a3418"/><circle cx="39" cy="33" r="2.8" fill="#5a3418"/>
  <circle cx="20" cy="39" r="3.5" fill="#e87d5a" opacity=".6"/><circle cx="44" cy="39" r="3.5" fill="#e87d5a" opacity=".6"/></g>
  <path d="M28 38q4 4 8 0" fill="none" stroke-width="2"/></g></svg>`

export const bakeFlip: MiniGameModule = {
  hint: '點一個麵包，它和上下左右的麵包都會翻面。想辦法把九個麵包全部烤成金黃色，一共三盤，要在時間內完成！',
  start({ root, signal }) {
    const n = P.size
    const rounds = P.scrambles.length
    root.innerHTML = `
      <div class="game-bar"><span>烤好盤數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><progress data-id="time" max="100" value="100"></progress></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${n}" role="group" aria-label="烤盤">
          ${'<button type="button" class="pick-cell"></button>'.repeat(n * n)}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始</button>
        <p class="pick-status" data-id="status" aria-live="polite">讓所有麵包都變成金黃色</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const cells = [...root.querySelectorAll<HTMLButtonElement>('.pick-cell')]
    const on: boolean[] = cells.map(() => true)
    find('start').focus()

    const toggle = (i: number) => {
      const x = i % n
      const y = Math.floor(i / n)
      on[i] = !on[i]
      if (x > 0) on[i - 1] = !on[i - 1]
      if (x < n - 1) on[i + 1] = !on[i + 1]
      if (y > 0) on[i - n] = !on[i - n]
      if (y < n - 1) on[i + n] = !on[i + n]
    }

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let done = 0
      let elapsed = 0
      let frame: number | undefined
      let lastTime = 0
      let pause = 0

      const score = () => Math.floor((done / rounds) * 100)
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${done}/${rounds}`
        find<HTMLProgressElement>('time').value = Math.max(0, (1 - elapsed / P.timeMs) * 100)
        cells.forEach((c, i) => {
          c.innerHTML = bun(on[i])
          c.setAttribute('aria-label', on[i] ? '金黃色麵包' : '還沒烤好的麵包')
        })
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: done >= rounds, score: score() })
      }
      const scramble = () => {
        on.fill(true)
        const picks = cells.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, P.scrambles[round])
        picks.forEach(toggle)
      }
      const press = (i: number) => {
        if (frame === undefined || pause > 0) return
        toggle(i)
        if (on.every(Boolean)) {
          done++
          round++
          find('status').textContent = '烤好一盤了！'
          if (round >= rounds) {
            draw()
            return finish()
          }
          pause = 700
        }
        draw()
      }
      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        if (pause > 0) {
          pause -= dt
          if (pause <= 0) {
            pause = 0
            scramble()
            find('status').textContent = '讓所有麵包都變成金黃色'
          }
        } else elapsed += dt
        draw()
        if (elapsed >= P.timeMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      find('start').addEventListener('click', () => {
        find('start').hidden = true
        scramble()
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }, options)
      cells.forEach((cell, i) => {
        cell.addEventListener('pointerdown', (e) => e.button === 0 && press(i), options)
        cell.addEventListener('click', (e) => e.detail === 0 && press(i), options)
      })
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
