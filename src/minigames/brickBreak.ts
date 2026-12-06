import { BRICK_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const BALL = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#f7c873" stroke="#5a3418" stroke-width="3"/></svg>`

export const brickBreak: MiniGameModule = {
  hint: '左右滑動（或按 ← → 鍵）移動餅乾板，把球彈回去打碎巧克力磚。球掉下去會扣一條命！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>打碎巧克力磚</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘生命</span><b data-id="lives"></b></div>
      <div class="catch-pad brick-pad" data-id="pad" tabindex="0" role="application" aria-label="打磚塊區">
        <p class="catch-start" data-id="start">點一下開始</p>
        <div class="brick-paddle" data-id="paddle"></div>
        <div class="brick-ball" data-id="ball">${BALL}</div>
      </div>`
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const paddle = find('paddle')
    const ball = find('ball')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const W = pad.clientWidth
      const H = pad.clientHeight
      const pw = W * (P.paddleWidthPct / 100)
      const ph = 12
      const py = H - 26
      const r = 8
      const bw = (W - 16) / P.columns
      const bh = 18
      const bricks: { el: HTMLElement; x: number; y: number }[] = []
      for (let row = 0; row < P.rows; row++) {
        for (let col = 0; col < P.columns; col++) {
          const el = document.createElement('div')
          el.className = 'brick'
          el.style.cssText = `left:${8 + col * bw + 1}px;top:${12 + row * (bh + 3)}px;width:${bw - 2}px;height:${bh}px;background:${row % 2 ? '#7a4a2b' : '#a8704a'}`
          pad.append(el)
          bricks.push({ el, x: 8 + col * bw, y: 12 + row * (bh + 3) })
        }
      }
      const total = bricks.length
      const keys = new Set<string>()
      let px = W / 2
      let bx = W / 2
      let by = py - r - 2
      let vx = 0
      let vy = 0
      let lives = P.lives
      let broken = 0
      let elapsed = 0
      let launched = false
      let frame: number | undefined
      let lastTime = 0

      const goal = Math.ceil(total * P.goalRatio)
      const score = () => Math.min(100, Math.floor((broken / goal) * 100))
      const serve = () => {
        launched = false
        bx = px
        by = py - r - 2
        const a = (-Math.PI / 2) + (Math.random() - 0.5) * 0.8
        vx = Math.cos(a) * P.speed
        vy = Math.sin(a) * P.speed
      }
      const draw = () => {
        paddle.style.cssText = `left:${px - pw / 2}px;top:${py}px;width:${pw}px;height:${ph}px`
        ball.style.cssText = `left:${bx - r}px;top:${by - r}px;width:${r * 2}px;height:${r * 2}px`
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${broken}/${goal}`
        find('lives').textContent = '❤'.repeat(Math.max(0, lives)) || '—'
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: broken >= goal, score: score() })
      }
      const tick = (now: number) => {
        const dt = Math.min(40, Math.max(0, now - lastTime)) / 1000
        lastTime = now
        elapsed += dt * 1000
        px = Math.min(W - pw / 2, Math.max(pw / 2, px + (Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))) * 360 * dt))
        if (!launched) {
          bx = px
        } else {
          bx += vx * dt
          by += vy * dt
          if (bx < r) { bx = r; vx = Math.abs(vx) }
          if (bx > W - r) { bx = W - r; vx = -Math.abs(vx) }
          if (by < r) { by = r; vy = Math.abs(vy) }
          // 餅乾板：依擊中位置改變彈出角度
          if (vy > 0 && by + r >= py && by + r <= py + ph + 8 && Math.abs(bx - px) <= pw / 2 + r) {
            const off = (bx - px) / (pw / 2)
            const a = -Math.PI / 2 + off * 1.0
            vx = Math.cos(a) * P.speed
            vy = Math.sin(a) * P.speed
            by = py - r
          }
          for (let i = bricks.length - 1; i >= 0; i--) {
            const b = bricks[i]
            if (bx + r > b.x && bx - r < b.x + bw && by + r > b.y && by - r < b.y + bh) {
              const overlapX = Math.min(bx + r - b.x, b.x + bw - (bx - r))
              const overlapY = Math.min(by + r - b.y, b.y + bh - (by - r))
              if (overlapX < overlapY) vx = -vx
              else vy = -vy
              b.el.remove()
              bricks.splice(i, 1)
              broken++
              break
            }
          }
          if (by > H + r) {
            lives--
            if (lives > 0) serve()
          }
        }
        draw()
        if (broken >= goal || lives <= 0 || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }
      const begin = () => {
        if (frame === undefined) {
          find('start').hidden = true
          lastTime = performance.now()
          frame = requestAnimationFrame(tick)
          return
        }
        launched = true
      }
      const moveTo = (e: PointerEvent) => {
        const rect = pad.getBoundingClientRect()
        px = Math.min(W - pw / 2, Math.max(pw / 2, e.clientX - rect.left))
      }
      pad.addEventListener('pointerdown', (e) => {
        pad.setPointerCapture(e.pointerId)
        moveTo(e)
        begin()
        launched = true
      }, options)
      pad.addEventListener('pointermove', moveTo, options)
      pad.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          keys.add(e.key)
          if (frame === undefined) begin()
          launched = true
        }
      }, options)
      pad.addEventListener('keyup', (e) => keys.delete(e.key), options)
      signal.addEventListener('abort', finish, options)
      serve()
      draw()
    })
  },
}
