import { LEMON_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const lemonArt = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 32q0-8 8-8q4-12 18-12t18 12q8 0 8 8t-8 8q-4 12-18 12T14 40q-8 0-8-8Z" fill="#ffe56a"/>
  <path d="M42 14q6-6 12-2q-5 6-12 2Z" fill="#6fae52"/>
  <g stroke="none"><circle cx="24" cy="30" r="2.8" fill="#5a3418"/><circle cx="40" cy="30" r="2.8" fill="#5a3418"/>
  <circle cx="18" cy="37" r="3.5" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="37" r="3.5" fill="#e87d5a" opacity=".6"/></g>
  <path d="M28 36q4 4 8 0" fill="none" stroke-width="2"/></g></svg>`

export const lemonSqueeze: MiniGameModule = {
  hint: '狂點檸檬（或連按空白鍵）擠出檸檬汁！汁量會一直流失，在時間內裝滿指定杯數就成功。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>裝滿杯數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><progress data-id="time" max="100" value="100"></progress></div>
      <div class="catch-pad lemon-pad" data-id="pad">
        <button type="button" class="lemon-btn" data-id="lemon" aria-label="擠檸檬" autofocus>${lemonArt}</button>
        <progress class="lemon-juice" data-id="juice" max="100" value="0" aria-label="汁量"></progress>
        <p class="crack-status" data-id="status" aria-live="polite">用力擠！</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let juice = 0
      let cups = 0
      let last = performance.now()
      const start = last
      let frame = 0

      const score = () => Math.min(100, Math.floor(((cups + juice / 100) / P.goalCups) * 100))
      const draw = () => {
        find<HTMLProgressElement>('juice').value = juice
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${cups}/${P.goalCups}`
      }
      const finish = () => {
        cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: cups >= P.goalCups, score: score() })
      }
      const press = () => {
        juice += P.gainPerPress
        if (juice >= 100) {
          juice = 0
          cups++
          find('status').textContent = `第 ${cups} 杯裝滿了！`
          if (cups >= P.goalCups) return finish()
        }
        draw()
      }
      const tick = (now: number) => {
        const dt = (now - last) / 1000
        last = now
        juice = Math.max(0, juice - P.drainPerSec * dt)
        const left = 1 - (now - start) / P.durationMs
        find<HTMLProgressElement>('time').value = Math.max(0, left * 100)
        draw()
        if (left <= 0) return finish()
        frame = requestAnimationFrame(tick)
      }

      find('lemon').addEventListener('pointerdown', (e) => {
        e.preventDefault()
        press()
      }, options)
      root.addEventListener('keydown', (e) => {
        if (e.code !== 'Space' || e.repeat) return
        e.preventDefault()
        press()
      }, options)
      signal.addEventListener('abort', finish, options)
      draw()
      frame = requestAnimationFrame(tick)
    })
  },
}
