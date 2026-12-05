import { SIFTING_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const SACK_ART = `<svg class="sift-art" viewBox="0 0 200 170" aria-hidden="true">
  <rect data-id="stream" x="100" y="62" width="0" height="72" rx="4" fill="#fff" stroke="#7a4a2b" stroke-width="2"/>
  <g transform="rotate(35 100 40)">
    <path d="M72 8h56l8 50q-36 14-72 0z" fill="#fff3dc" stroke="#5a3418" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="88" cy="30" r="4" fill="#5a3418"/><circle cx="112" cy="30" r="4" fill="#5a3418"/>
    <path d="M92 40q8 8 16 0" fill="none" stroke="#5a3418" stroke-width="3" stroke-linecap="round"/>
  </g>
  <path d="M62 134q38-22 76 0z" fill="#fff" stroke="#7a4a2b" stroke-width="3"/>
  <path d="M45 132h110q-6 32-55 32t-55-32z" fill="#e87d5a" stroke="#5a3418" stroke-width="5" stroke-linejoin="round"/>
</svg>`

export const sifting: MiniGameModule = {
  hint: '按住畫面（或空白鍵、↑ 鍵）倒快一點，放開就變慢。讓指針留在綠色區間，累積夠久就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>篩粉進度</span><progress data-id="progress" max="100" value="0"></progress><b data-id="percent">0%</b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="sift-pad" data-id="pad" tabindex="0" autofocus role="application" aria-label="倒麵粉區">
        ${SACK_ART}
        <div class="sift-meter"><div class="sift-zone" data-id="zone"></div><div class="sift-needle" data-id="needle"></div></div>
        <div class="sift-scale"><span>慢</span><b data-id="status">按住開始</b><span>快</span></div>
      </div>
    `
    const find = <T extends Element = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const holds = new Set<number | string>() // 正在按住的指標或按鍵
      let speed = 0
      let elapsed = 0
      let inZone = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((inZone / P.goalMs) * 100))
      const zoneCenter = () => P.zoneCenter + P.zoneSwing * Math.sin((elapsed / P.zonePeriodMs) * Math.PI * 2)

      const draw = () => {
        const zone = find('zone')
        zone.style.left = `${zoneCenter() - P.zoneWidth / 2}%`
        zone.style.width = `${P.zoneWidth}%`
        find('needle').style.left = `${speed}%`
        const stream = find<SVGRectElement>('stream')
        stream.setAttribute('x', String(100 - speed * 0.09))
        stream.setAttribute('width', String(speed * 0.18))
        find<HTMLProgressElement>('progress').value = score()
        find('percent').textContent = `${score()}%`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: inZone >= P.goalMs, score: score() })
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        const change = holds.size > 0 ? P.risePerSec : -P.fallPerSec
        speed = Math.min(100, Math.max(0, speed + (change * dt) / 1000))
        const diff = speed - zoneCenter()
        const good = Math.abs(diff) <= P.zoneWidth / 2
        if (good) inZone += dt
        find('status').textContent = good ? '剛剛好！' : diff < 0 ? '太慢了' : '太快了'
        pad.classList.toggle('is-good', good)
        draw()
        if (inZone >= P.goalMs || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      // 第一次按住才開始計時
      const press = (key: number | string) => {
        holds.add(key)
        if (frame !== undefined) return
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }

      const isPourKey = (e: KeyboardEvent) => e.code === 'Space' || e.key === 'ArrowUp'
      const release = (e: PointerEvent) => holds.delete(e.pointerId)

      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button !== 0) return
          pad.setPointerCapture(e.pointerId)
          press(e.pointerId)
        },
        options,
      )
      pad.addEventListener('pointerup', release, options)
      pad.addEventListener('pointercancel', release, options)
      pad.addEventListener('lostpointercapture', release, options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (!isPourKey(e)) return
          e.preventDefault()
          press(e.code)
        },
        options,
      )
      window.addEventListener('keyup', (e) => holds.delete(e.code), options)
      window.addEventListener('blur', () => holds.clear(), options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
