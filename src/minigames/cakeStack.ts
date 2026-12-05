import { CAKE_STACK_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const FILLS = ['#f7c873', '#f6a5c0', '#fff3dc', '#a8704a']

const FACE_ART = `<svg viewBox="0 0 40 16" aria-hidden="true">
  <circle cx="13" cy="6" r="2" fill="#5a3418"/><circle cx="27" cy="6" r="2" fill="#5a3418"/>
  <circle cx="6" cy="10" r="3" fill="#e87d5a" opacity=".6"/><circle cx="34" cy="10" r="3" fill="#e87d5a" opacity=".6"/>
  <path d="M17 9q3 4 6 0" fill="none" stroke="#5a3418" stroke-width="1.5" stroke-linecap="round"/>
</svg>`

interface Layer {
  x: number // 左緣，遊戲區寬度的百分比
  width: number
}

export const cakeStack: MiniGameModule = {
  hint: '蛋糕層左右移動，點畫面（或空白鍵、Enter）放下。超出下層的部分會被切掉，完全落空就結束。疊到目標層數才算成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>疊好層數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="catch-pad stack-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="放下蛋糕層">
        <p class="stack-status" data-id="status" aria-live="polite">點一下放下第一層</p>
        <div data-id="tower"></div>
        <div class="stack-layer" data-id="moving">${FACE_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const moving = find('moving')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let top: Layer = { x: 50 - P.startWidth / 2, width: P.startWidth }
      let x = 0
      let direction = 1
      let placed = 0
      let frame = 0
      let lastTime = performance.now()

      const score = () => Math.min(100, Math.floor((placed / P.goalLayers) * 100))

      const place = (el: HTMLElement, layer: Layer, level: number) => {
        el.style.left = `${layer.x}%`
        el.style.width = `${layer.width}%`
        el.style.bottom = `${level * P.layerHeight}%`
        el.style.height = `${P.layerHeight}%`
      }

      const addLayer = (layer: Layer, level: number) => {
        const el = document.createElement('div')
        el.className = 'stack-layer'
        el.style.background = FILLS[level % FILLS.length]
        place(el, layer, level)
        find('tower').append(el)
      }

      // 第 0 層是底座，移動中的是第 placed + 1 層
      const draw = () => {
        place(moving, { x, width: top.width }, placed + 1)
        moving.style.background = FILLS[(placed + 1) % FILLS.length]
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${placed}/${P.goalLayers}`
      }

      const finish = () => {
        cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: placed >= P.goalLayers, score: score() })
      }

      const drop = () => {
        const offset = x - top.x
        const perfect = Math.abs(offset) <= P.perfectOffset
        const width = perfect ? top.width : top.width - Math.abs(offset)
        if (width <= 0) {
          moving.hidden = true
          finish()
          return
        }
        top = { x: perfect ? top.x : Math.max(x, top.x), width }
        placed++
        addLayer(top, placed)
        find('status').textContent = perfect ? '完美對齊！' : '切掉了一點…'
        if (placed >= P.goalLayers) {
          moving.hidden = true
          draw()
          finish()
          return
        }
        // 下一層從左右兩側輪流出現
        direction = placed % 2 === 0 ? 1 : -1
        x = direction === 1 ? 0 : 100 - top.width
        draw()
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        x += (direction * (P.speedPerSec + placed * P.speedStepPerSec) * dt) / 1000
        const max = 100 - top.width
        if (x >= max) {
          x = max
          direction = -1
        } else if (x <= 0) {
          x = 0
          direction = 1
        }
        draw()
        frame = requestAnimationFrame(tick)
      }

      pad.addEventListener('pointerdown', (e) => e.button === 0 && drop(), options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.code !== 'Space' && e.key !== 'Enter') return
          if ((e.target as Element).closest('button')) return // 保留「離開」鈕的鍵盤操作
          e.preventDefault()
          if (!e.repeat) drop()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      addLayer(top, 0)
      draw()
      frame = requestAnimationFrame(tick)
    })
  },
}
