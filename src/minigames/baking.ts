import { BAKING_PARAMS as P } from '../data/minigames'
import { VOLCANO_ART } from '../scenes/art'
import type { MiniGameModule, MiniGameResult } from './types'

export const baking: MiniGameModule = {
  hint: '按「加柴」（↑ 鍵）升溫、「灑水」（↓ 鍵）降溫，爐溫反應會慢半拍，還要小心火山噴發。讓指針留在綠色區間，累積夠久就烤得漂亮！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>烘焙進度</span><progress data-id="progress" max="100" value="0"></progress><b data-id="percent">0%</b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="sift-pad bake-pad" data-id="pad">
        ${VOLCANO_ART.replace('<svg ', '<svg class="sift-art" ')}
        <div class="sift-meter"><div class="sift-zone" data-id="zone"></div><div class="sift-needle" data-id="needle"></div></div>
        <div class="sift-scale"><span>冷</span><b data-id="status" aria-live="polite">按加柴開始</b><span>燙</span></div>
        <div class="bake-actions">
          <button type="button" class="btn" data-id="water">灑水降溫</button>
          <button type="button" class="btn btn-danger" data-id="stoke" autofocus>加柴升溫</button>
        </div>
      </div>
    `
    const find = <T extends Element = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    find<HTMLButtonElement>('stoke').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let temp: number = P.startTemp
      let pending = 0 // 尚未反應到爐溫上的熱量
      let elapsed = 0
      let inZone = 0
      let nextErupt: number = P.eruptEveryMs
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((inZone / P.goalMs) * 100))
      const clamp = (n: number) => Math.min(100, Math.max(0, n))

      const draw = () => {
        find('needle').style.left = `${temp}%`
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
        if (elapsed >= nextErupt) {
          pending += P.eruptHeat
          nextErupt += P.eruptEveryMs
        }
        const applied = pending * Math.min(1, dt / P.lagMs)
        pending -= applied
        temp = clamp(temp + applied - (P.coolPerSec * dt) / 1000)
        const good = temp >= P.zoneMin && temp <= P.zoneMax
        if (good) inZone += dt
        const warning = nextErupt - elapsed <= P.eruptWarnMs
        const status = warning ? '火山要噴發了！' : good ? '香噴噴！' : temp < P.zoneMin ? '太冷了' : '快烤焦了'
        // 只在文字改變時更新，避免報讀軟體重複朗讀
        if (find('status').textContent !== status) find('status').textContent = status
        pad.classList.toggle('is-good', good)
        pad.classList.toggle('is-warning', warning)
        draw()
        if (inZone >= P.goalMs || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      // 第一次操作才開始計時
      const heat = (amount: number) => {
        pending += amount
        if (frame !== undefined) return
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }

      find('stoke').addEventListener('click', () => heat(P.stokeHeat), options)
      find('water').addEventListener('click', () => heat(-P.waterHeat), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return
          e.preventDefault()
          if (!e.repeat) heat(e.key === 'ArrowUp' ? P.stokeHeat : -P.waterHeat)
        },
        options,
      )
      signal.addEventListener('abort', finish, options)

      const zone = find('zone')
      zone.style.left = `${P.zoneMin}%`
      zone.style.width = `${P.zoneMax - P.zoneMin}%`
      draw()
    })
  },
}
