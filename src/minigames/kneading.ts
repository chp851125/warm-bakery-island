import { KNEADING_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const DOUGH_ART = `<svg viewBox="0 0 200 160" aria-hidden="true">
  <path d="M100 20c48 0 84 30 84 70 0 38-36 52-84 52s-84-14-84-52c0-40 36-70 84-70z" fill="#fbe3b0" stroke="#5a3418" stroke-width="5"/>
  <path d="M55 58c8-12 20-18 34-20" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
  <circle cx="76" cy="92" r="6" fill="#5a3418"/><circle cx="124" cy="92" r="6" fill="#5a3418"/>
  <path d="M90 106q10 10 20 0" fill="none" stroke="#5a3418" stroke-width="4" stroke-linecap="round"/>
  <circle cx="60" cy="108" r="8" fill="#e87d5a" opacity=".5"/><circle cx="140" cy="108" r="8" fill="#e87d5a" opacity=".5"/>
</svg>`

export const kneading: MiniGameModule = {
  hint: '按住麵糰來回搓揉，或交替按 ← → 鍵。時間內揉滿就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>揉捏度</span><progress data-id="progress" max="100" value="0"></progress><b data-id="percent">0%</b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="knead-pad" data-id="pad" tabindex="0" autofocus role="application" aria-label="揉麵區">
        <div class="knead-dough" data-id="dough">${DOUGH_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const dough = find('dough')
    const showTime = (ms: number) => {
      find('time').textContent = `${(ms / 1000).toFixed(1)} 秒`
    }
    showTime(P.durationMs)
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let distance = 0
      let timer: number | undefined
      let last: { id: number; x: number; y: number } | null = null
      let lastKey = ''

      const score = () => Math.min(100, Math.floor((distance / P.goalDistance) * 100))

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: distance >= P.goalDistance, score: score() })
      }

      // 第一次揉捏才開始計時
      const startTimer = () => {
        if (timer !== undefined) return
        const endAt = performance.now() + P.durationMs
        timer = window.setInterval(() => {
          const left = Math.max(0, endAt - performance.now())
          showTime(left)
          if (left === 0) finish()
        }, 100)
      }

      const knead = (amount: number, dx: number, dy: number) => {
        if (amount <= 0) return
        startTimer()
        distance += amount
        const flat = Math.abs(dx) >= Math.abs(dy)
        dough.style.transform = `translate(${Math.sign(dx) * 8}%, ${Math.sign(dy) * 5}%) scale(${flat ? '1.15, .85' : '.88, 1.12'})`
        find<HTMLProgressElement>('progress').value = score()
        find('percent').textContent = `${score()}%`
        if (distance >= P.goalDistance) finish()
      }

      const release = (e: PointerEvent) => {
        if (last?.id !== e.pointerId) return
        last = null
        dough.style.transform = ''
      }

      pad.addEventListener(
        'pointerdown',
        (e) => {
          if (last) return
          pad.setPointerCapture(e.pointerId)
          last = { id: e.pointerId, x: e.clientX, y: e.clientY }
          startTimer()
        },
        options,
      )
      pad.addEventListener(
        'pointermove',
        (e) => {
          if (last?.id !== e.pointerId) return
          const dx = e.clientX - last.x
          const dy = e.clientY - last.y
          last = { id: e.pointerId, x: e.clientX, y: e.clientY }
          knead(Math.min(P.maxStepDistance, Math.hypot(dx, dy) / pad.clientWidth), dx, dy)
        },
        options,
      )
      pad.addEventListener('pointerup', release, options)
      pad.addEventListener('pointercancel', release, options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          if (e.repeat || e.key === lastKey) return
          lastKey = e.key
          knead(P.keyDistance, e.key === 'ArrowLeft' ? -1 : 1, 0)
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
    })
  },
}
