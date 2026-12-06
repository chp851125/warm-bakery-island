import { DODGE_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const SHIP_ART = `<svg viewBox="0 0 64 56" aria-hidden="true"><g stroke="#5a3418" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 24h52q-4 26-26 26T6 24z" fill="#f0a95b"/><path d="M32 24V6l16 12z" fill="#fff3dc"/>
  <g stroke="none"><circle cx="24" cy="34" r="3" fill="#5a3418"/><circle cx="40" cy="34" r="3" fill="#5a3418"/></g>
  <path d="M27 40q5 5 10 0" fill="none" stroke-width="3"/></g></svg>`
const ROCK_ART = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 36q-2-20 16-26q22-2 22 22q0 10-18 10T6 36z" fill="#a98f78" stroke="#5a3418" stroke-width="4" stroke-linejoin="round"/>
  <path d="M16 20q4-5 9-5" fill="none" stroke="#fff3dc" stroke-width="3" stroke-linecap="round"/></svg>`

export const riverDodge: MiniGameModule = {
  hint: '巧克力河上漂來石頭！電腦用滑鼠左鍵往左、右鍵往右（或按 ← → 鍵），手機點左、中、右水道，讓小船閃開，撐到時間結束就成功。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>剩餘時間</span><progress data-id="progress" max="100" value="0"></progress><b data-id="time"></b></div>
      <div class="game-bar"><span>船的生命</span><b data-id="lives"></b></div>
      <div class="catch-pad river-pad" data-id="pad" tabindex="0" autofocus role="application" aria-label="巧克力河">
        <div class="river-ship" data-id="ship">${SHIP_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const ship = find('ship')
    const laneX = (lane: number) => ((lane + 0.5) / P.lanes) * 100

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let lane = Math.floor(P.lanes / 2)
      let lives = P.lives
      let elapsed = 0
      let spawnIn = 600
      let last = performance.now()
      let raf = 0
      const rocks: { el: HTMLElement; lane: number; y: number }[] = []

      const score = () => Math.min(100, Math.floor((elapsed / P.durationMs) * 100))
      const place = () => {
        ship.style.left = `${laneX(lane)}%`
      }
      const drawLives = () => {
        find('lives').textContent = '♥'.repeat(lives) + '♡'.repeat(P.lives - lives)
      }
      const move = (l: number) => {
        lane = Math.max(0, Math.min(P.lanes - 1, l))
        place()
      }

      const finish = () => {
        cancelAnimationFrame(raf)
        listeners.abort()
        resolve({ success: lives > 0 && elapsed >= P.durationMs, score: score() })
      }

      const tick = (now: number) => {
        const dt = Math.min(now - last, P.maxFrameMs)
        last = now
        elapsed += dt
        spawnIn -= dt
        if (spawnIn <= 0) {
          const el = document.createElement('div')
          el.className = 'river-rock'
          el.innerHTML = ROCK_ART
          const l = Math.floor(Math.random() * P.lanes)
          el.style.left = `${laneX(l)}%`
          pad.append(el)
          rocks.push({ el, lane: l, y: -10 })
          spawnIn = P.spawnMs * (1 - 0.4 * (elapsed / P.durationMs))
        }
        const speed = (100 + 15) / P.fallMs
        for (const r of [...rocks]) {
          r.y += speed * dt
          r.el.style.top = `${r.y}%`
          if (r.y >= P.hitY && r.y <= P.hitY + 12 && r.lane === lane) {
            lives--
            drawLives()
            r.y = 200
          }
          if (r.y > 105) {
            r.el.remove()
            rocks.splice(rocks.indexOf(r), 1)
          }
        }
        find<HTMLProgressElement>('progress').value = score()
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
        if (lives <= 0 || elapsed >= P.durationMs) return finish()
        raf = requestAnimationFrame(tick)
      }

      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (e.pointerType === 'mouse') {
            if (e.button === 0) move(lane - 1)
            else if (e.button === 2) move(lane + 1)
            return
          }
          if (e.button !== 0) return
          const rect = pad.getBoundingClientRect()
          move(Math.floor(((e.clientX - rect.left) / rect.width) * P.lanes))
        },
        options,
      )
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') move(lane - 1)
          else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') move(lane + 1)
          else return
          e.preventDefault()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      place()
      drawLives()
      raf = requestAnimationFrame((t) => {
        last = t
        raf = requestAnimationFrame(tick)
      })
    })
  },
}
