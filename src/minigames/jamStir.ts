import { JAM_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const POT = `<svg viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="88" fill="#a8704a" stroke="#5a3418" stroke-width="8"/>
  <circle cx="100" cy="100" r="68" fill="#6b5bd2" stroke="#5a3418" stroke-width="6"/>
  <g fill="#9a8cf0" opacity=".8"><circle cx="70" cy="84" r="8"/><circle cx="128" cy="116" r="10"/><circle cx="118" cy="70" r="6"/></g>
  <g fill="#fff3dc" stroke="none"><circle cx="84" cy="96" r="4"/><circle cx="116" cy="96" r="4"/></g>
  <path d="M90 112q10 8 20 0" fill="none" stroke="#fff3dc" stroke-width="4" stroke-linecap="round"/>
</svg>`

export const jamStir: MiniGameModule = {
  hint: '按住鍋子，繞著圈圈攪動藍莓醬（任一方向都可以）。停太久會燒焦、進度倒退！鍵盤：連按空白鍵。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>攪拌圈數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad jam-pad" data-id="pad" tabindex="0" role="application" aria-label="攪果醬區">
        <p class="catch-start" data-id="start">點一下開始</p>
        <div class="jam-pot" data-id="pot">${POT}</div>
      </div>`
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const pot = find('pot')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let turns = 0
      let elapsed = 0
      let lastStir = 0
      let angle = 0
      let spin = 0
      let last: number | null = null
      let frame: number | undefined
      let lastTime = 0
      let pressed = false

      const score = () => Math.min(100, Math.floor((turns / P.goalTurns) * 100))
      const draw = () => {
        pot.style.transform = `rotate(${spin}deg)`
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${turns.toFixed(1)}/${P.goalTurns}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: turns >= P.goalTurns, score: score() })
      }
      const tick = (now: number) => {
        const dt = Math.min(50, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        // 停太久會燒焦，進度慢慢倒退
        if (elapsed - lastStir > P.idleMs) turns = Math.max(0, turns - (P.burnPerSec * dt) / 1000)
        draw()
        if (turns >= P.goalTurns || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }
      const begin = () => {
        if (frame !== undefined) return
        find('start').hidden = true
        lastTime = performance.now()
        lastStir = 0
        frame = requestAnimationFrame(tick)
      }
      const add = (rad: number) => {
        turns += Math.abs(rad) / (2 * Math.PI)
        spin += (rad * 180) / Math.PI
        lastStir = elapsed
      }
      const pointAngle = (e: PointerEvent) => {
        const r = pad.getBoundingClientRect()
        return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2))
      }
      pad.addEventListener('pointerdown', (e) => {
        pressed = true
        pad.setPointerCapture(e.pointerId)
        begin()
        last = pointAngle(e)
      }, options)
      pad.addEventListener('pointermove', (e) => {
        if (!pressed || frame === undefined || last === null) return
        angle = pointAngle(e)
        let d = angle - last
        if (d > Math.PI) d -= 2 * Math.PI
        if (d < -Math.PI) d += 2 * Math.PI
        last = angle
        if (Math.abs(d) < 1.2) add(d)
        draw()
      }, options)
      const release = () => {
        pressed = false
        last = null
      }
      pad.addEventListener('pointerup', release, options)
      pad.addEventListener('pointercancel', release, options)
      pad.addEventListener('keydown', (e) => {
        if (e.code !== 'Space' && e.key !== 'Enter') return
        e.preventDefault()
        if (frame === undefined) return begin()
        add(P.keyTurn * 2 * Math.PI)
        draw()
      }, options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
