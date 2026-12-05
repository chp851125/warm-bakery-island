import { CHOCOLATE_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const BALL_ART = `<svg viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="17" fill="#7a4a2b" stroke="#5a3418" stroke-width="4"/>
  <path d="M10 17q2-7 9-9" fill="none" stroke="#f7c873" stroke-width="4" stroke-linecap="round"/>
</svg>`

const BASKET_ART = `<svg viewBox="0 0 100 60" aria-hidden="true">
  <path d="M6 10h88l-11 42q-33 10-66 0z" fill="#f0a95b" stroke="#5a3418" stroke-width="5" stroke-linejoin="round"/>
  <path d="M3 10h94" stroke="#5a3418" stroke-width="9" stroke-linecap="round"/>
  <circle cx="37" cy="30" r="4" fill="#5a3418"/><circle cx="63" cy="30" r="4" fill="#5a3418"/>
  <path d="M43 39q7 7 14 0" fill="none" stroke="#5a3418" stroke-width="3" stroke-linecap="round"/>
</svg>`

export const chocolateCatch: MiniGameModule = {
  hint: '在畫面上左右滑動（或按住 ← → 鍵）移動籃子接住巧克力球。時間內接滿就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>接到數量</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad" data-id="pad" tabindex="0" autofocus role="application" aria-label="接巧克力球區">
        <p class="catch-start" data-id="start">點一下開始</p>
        <div class="catch-basket" data-id="basket">${BASKET_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const basket = find('basket')
    basket.style.width = `${P.basketWidth}%`
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const keys = new Set<string>() // 正在按住的方向鍵
      const balls: { el: HTMLElement; x: number; y: number }[] = []
      let basketX = 50
      let lastSpawnX = 50
      let caught = 0
      let elapsed = 0
      let nextSpawn = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((caught / P.goalCount) * 100))
      const clampX = (x: number) => Math.min(100 - P.basketWidth / 2, Math.max(P.basketWidth / 2, x))

      const draw = () => {
        basket.style.left = `${basketX}%`
        for (const ball of balls) {
          ball.el.style.left = `${ball.x}%`
          ball.el.style.top = `${ball.y}%`
        }
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${caught}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: caught >= P.goalCount, score: score() })
      }

      // 新球與前一顆的水平距離有限制，確保來得及接
      const spawn = () => {
        const min = Math.max(P.spawnMargin, lastSpawnX - P.maxSpawnShift)
        const max = Math.min(100 - P.spawnMargin, lastSpawnX + P.maxSpawnShift)
        lastSpawnX = min + Math.random() * (max - min)
        const el = document.createElement('div')
        el.className = 'catch-ball'
        el.innerHTML = BALL_ART
        pad.append(el)
        balls.push({ el, x: lastSpawnX, y: 0 })
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
        basketX = clampX(basketX + (direction * P.keySpeedPerSec * dt) / 1000)
        if (elapsed >= nextSpawn) {
          spawn()
          nextSpawn += P.spawnMs
        }
        for (let i = balls.length - 1; i >= 0; i--) {
          const ball = balls[i]
          const before = ball.y
          ball.y += (100 * dt) / P.fallMs
          const hit = before < P.catchY && ball.y >= P.catchY && Math.abs(ball.x - basketX) <= P.basketWidth / 2
          if (hit) caught++
          if (hit || ball.y >= 100) {
            ball.el.remove()
            balls.splice(i, 1)
          }
        }
        draw()
        if (caught >= P.goalCount || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      // 第一次操作才開始計時
      const begin = () => {
        if (frame !== undefined) return
        find('start').hidden = true
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }

      const moveTo = (e: PointerEvent) => {
        const rect = pad.getBoundingClientRect()
        basketX = clampX(((e.clientX - rect.left - pad.clientLeft) / pad.clientWidth) * 100)
        draw()
      }

      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button !== 0) return
          pad.setPointerCapture(e.pointerId)
          moveTo(e)
          begin()
        },
        options,
      )
      pad.addEventListener('pointermove', moveTo, options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          keys.add(e.key)
          begin()
        },
        options,
      )
      window.addEventListener('keyup', (e) => keys.delete(e.key), options)
      window.addEventListener('blur', () => keys.clear(), options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
