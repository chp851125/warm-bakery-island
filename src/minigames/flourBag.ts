import { FLOUR_BAG_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const BAG_ART = `<svg viewBox="0 0 100 120" preserveAspectRatio="none" aria-hidden="true">
  <path d="M8 4h84q-8 14-2 30q12 40 6 66q-4 16-46 16T4 100q-6-26 6-66q6-16-2-30z" fill="#fff3dc" stroke="#5a3418" stroke-width="4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
</svg>`

const FACE_ART = `<svg viewBox="0 0 80 40" aria-hidden="true">
  <circle cx="26" cy="14" r="4" fill="#5a3418"/><circle cx="54" cy="14" r="4" fill="#5a3418"/>
  <circle cx="14" cy="24" r="6" fill="#e87d5a" opacity=".5"/><circle cx="66" cy="24" r="6" fill="#e87d5a" opacity=".5"/>
  <path d="M33 23q7 8 14 0" fill="none" stroke="#5a3418" stroke-width="3" stroke-linecap="round"/>
</svg>`

export const flourBag: MiniGameModule = {
  hint: '按住畫面（或空白鍵、Enter）倒麵粉，倒到虛線附近就放開。時間內裝好足夠的袋數就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>裝好袋數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad fill-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="倒麵粉">
        <p class="fill-status" data-id="status" aria-live="polite">按住開始倒麵粉</p>
        <div class="fill-bag">
          ${BAG_ART}
          <div class="fill-gauge">
            <div class="fill-flour" data-id="flour"></div>
            <div class="fill-line" data-id="line"></div>
          </div>
          <div class="fill-face">${FACE_ART}</div>
        </div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const newTarget = () => P.targetMin + Math.random() * (P.targetMax - P.targetMin)
      let target = newTarget()
      let level = 0
      let pouring = false
      let resting: number | null = null // 放開後展示結果的剩餘時間
      let filled = 0
      let elapsed = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((filled / P.goalCount) * 100))

      const draw = () => {
        find('flour').style.height = `${level}%`
        find('line').style.bottom = `${target}%`
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${filled}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: filled >= P.goalCount, score: score() })
      }

      const release = () => {
        if (!pouring) return
        pouring = false
        const off = level - target
        const good = Math.abs(off) <= P.tolerance
        if (good) filled++
        find('status').textContent = good ? '剛剛好！' : off > 0 ? '倒太多了…' : '不夠滿…'
        resting = P.restMs
        draw()
        if (filled >= P.goalCount) finish()
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        if (pouring) {
          level = Math.min(100, level + (P.fillPerSec * dt) / 1000)
          if (level >= 100) release()
        } else if (resting !== null) {
          resting -= dt
          if (resting <= 0) {
            resting = null
            level = 0
            target = newTarget()
            find('status').textContent = '換下一袋！'
          }
        }
        if (listeners.signal.aborted) return
        draw()
        if (elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      // 第一次按住才開始計時
      const press = () => {
        if (pouring || resting !== null) return
        pouring = true
        find('status').textContent = '倒麵粉中……'
        if (frame === undefined) {
          lastTime = performance.now()
          frame = requestAnimationFrame(tick)
        }
      }

      const isActionKey = (e: KeyboardEvent) => e.code === 'Space' || e.key === 'Enter'

      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (e.button !== 0) return
          pad.setPointerCapture(e.pointerId)
          press()
        },
        options,
      )
      pad.addEventListener('pointerup', release, options)
      pad.addEventListener('pointercancel', release, options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (!isActionKey(e)) return
          if ((e.target as Element).closest('button')) return // 保留「離開」鈕的鍵盤操作
          e.preventDefault()
          if (!e.repeat) press()
        },
        options,
      )
      window.addEventListener('keyup', (e) => isActionKey(e) && release(), options)
      window.addEventListener('blur', release, options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
