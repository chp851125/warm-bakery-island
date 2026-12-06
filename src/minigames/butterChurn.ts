import { CHURN_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const CHURN_ART = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 24h36l-4 32H18Z" fill="#c98f56"/>
  <ellipse cx="32" cy="24" rx="18" ry="6" fill="#ffe27a"/>
  <path d="M32 20L44 4" fill="none" stroke-width="5"/>
  <g stroke="none"><circle cx="26" cy="40" r="2.5" fill="#5a3418"/><circle cx="38" cy="40" r="2.5" fill="#5a3418"/></g>
  <path d="M27 45q5 5 10 0" fill="none" stroke-width="2"/>
</g></svg>`

export const butterChurn: MiniGameModule = {
  hint: '快速連點攪拌桶（或狂按空白鍵），進度條會一直回落。時間內衝滿三次就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>衝滿次數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad bell-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="攪拌桶">
        <div class="bell-art" data-id="art">${CHURN_ART}</div>
        <progress data-id="power" max="100" value="0" style="width:70%"></progress>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let power = 0
      let fills = 0
      let started = 0
      let last = 0
      let raf = 0

      const score = () => Math.min(100, Math.floor(((fills + power / 100) / P.goalFills) * 100))
      const draw = () => {
        find<HTMLProgressElement>('power').value = power
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${fills}/${P.goalFills}`
        find('time').textContent = started ? `${Math.max(0, Math.ceil((P.durationMs - (performance.now() - started)) / 1000))} 秒` : `${P.durationMs / 1000} 秒`
      }
      const finish = () => {
        cancelAnimationFrame(raf)
        listeners.abort()
        resolve({ success: fills >= P.goalFills, score: score() })
      }
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        power = Math.max(0, power - P.decayPerSec * dt)
        draw()
        if (now - started >= P.durationMs) return finish()
        raf = requestAnimationFrame(tick)
      }
      const tap = () => {
        if (!started) {
          started = last = performance.now()
          raf = requestAnimationFrame(tick)
        }
        power += P.gainPerTap
        if (power >= 100) {
          power = 0
          if (++fills >= P.goalFills) return finish()
        }
        draw()
      }

      pad.addEventListener('pointerdown', (e) => e.button === 0 && tap(), options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.code === 'Space' || e.key === 'Enter') {
            e.preventDefault()
            tap()
          }
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
