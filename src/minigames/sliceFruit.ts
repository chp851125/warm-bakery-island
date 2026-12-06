import { SLICE_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const CHERRY = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 18Q22 6 30 4" fill="none" stroke="#5a3418" stroke-width="3" stroke-linecap="round"/>
  <circle cx="19" cy="25" r="13" fill="#e8506a" stroke="#5a3418" stroke-width="3.5"/><g fill="#5a3418"><circle cx="14" cy="24" r="2"/><circle cx="24" cy="24" r="2"/></g>
  <g fill="#fff3dc" opacity=".7"><circle cx="11" cy="29" r="2.5"/><circle cx="27" cy="29" r="2.5"/></g></svg>`
const STONE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 28l4-14 12-8 12 6 3 15-9 8H12z" fill="#a89a8e" stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round"/>
  <g fill="#5a3418"><circle cx="16" cy="22" r="2"/><circle cx="26" cy="22" r="2"/></g><path d="M17 29q4-3 8 0" fill="none" stroke="#5a3418" stroke-width="2.5"/></svg>`

interface Item { el: HTMLElement; x: number; y: number; stone: boolean }

export const sliceFruit: MiniGameModule = {
  hint: '櫻桃從上面掉下來！按住並劃過櫻桃把它切開（點一下也行），別切到小石頭。鍵盤：空白鍵切最低的櫻桃。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>切到櫻桃</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad slice-pad" data-id="pad" tabindex="0" role="application" aria-label="切櫻桃區">
        <p class="catch-start" data-id="start">點一下開始</p>
      </div>`
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const items: Item[] = []
      let cut = 0
      let elapsed = 0
      let nextSpawn = 0
      let frame: number | undefined
      let lastTime = 0
      let pressed = false

      const score = () => Math.min(100, Math.floor((cut / P.goalCount) * 100))
      const draw = () => {
        for (const it of items) {
          it.el.style.left = `${it.x}%`
          it.el.style.top = `${it.y}%`
        }
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${cut}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: cut >= P.goalCount, score: score() })
      }
      const slice = (it: Item) => {
        items.splice(items.indexOf(it), 1)
        it.el.remove()
        cut = it.stone ? Math.max(0, cut - P.penalty) : cut + 1
      }
      const spawn = () => {
        const el = document.createElement('div')
        el.className = 'catch-ball'
        const stone = Math.random() < P.stoneChance
        el.innerHTML = stone ? STONE : CHERRY
        pad.append(el)
        items.push({ el, x: 10 + Math.random() * 80, y: -5, stone })
      }
      const tick = (now: number) => {
        const dt = Math.min(50, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        if (elapsed >= nextSpawn) {
          spawn()
          nextSpawn += P.spawnMs
        }
        for (let i = items.length - 1; i >= 0; i--) {
          items[i].y += (110 * dt) / P.fallMs
          if (items[i].y >= 105) {
            items[i].el.remove()
            items.splice(i, 1)
          }
        }
        draw()
        if (cut >= P.goalCount || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }
      const begin = () => {
        if (frame !== undefined) return
        find('start').hidden = true
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }
      // 手指（滑鼠）經過的位置有水果就切開
      const swipe = (e: PointerEvent) => {
        if (frame === undefined) return
        const rect = pad.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        for (const it of [...items]) {
          const dx = (it.x / 100) * rect.width - px
          const dy = (it.y / 100) * rect.height - py
          if (Math.hypot(dx, dy) <= P.radiusPx) slice(it)
        }
        draw()
      }
      pad.addEventListener('pointerdown', (e) => {
        pressed = true
        pad.setPointerCapture(e.pointerId)
        begin()
        swipe(e)
      }, options)
      pad.addEventListener('pointermove', (e) => pressed && swipe(e), options)
      pad.addEventListener('pointerup', () => (pressed = false), options)
      pad.addEventListener('pointercancel', () => (pressed = false), options)
      pad.addEventListener('keydown', (e) => {
        if (e.code !== 'Space' && e.key !== 'Enter') return
        e.preventDefault()
        if (e.repeat) return
        if (frame === undefined) return begin()
        const target = items.filter((i) => !i.stone && i.y > 0).sort((a, b) => b.y - a.y)[0]
        if (target) slice(target)
        draw()
      }, options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
