import { COCOA_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const POD_ART = `<svg viewBox="0 0 160 120" aria-hidden="true"><g stroke="#5a3418" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 60q22-48 72-48t72 48q-22 48-72 48T8 60z" fill="#f0a95b"/>
  <path d="M30 40q50-16 100 0M30 80q50 16 100 0" fill="none" stroke="#7a4a2b" stroke-width="4"/>
  <g stroke="none"><circle cx="62" cy="56" r="5" fill="#5a3418"/><circle cx="98" cy="56" r="5" fill="#5a3418"/>
  <circle cx="46" cy="68" r="8" fill="#e87d5a" opacity=".6"/><circle cx="114" cy="68" r="8" fill="#e87d5a" opacity=".6"/></g>
  <path d="M71 68q9 9 18 0" fill="none" stroke-width="4"/>
  <path class="crack c1" d="M80 13l-8 12 12 8-6 9" fill="none" stroke-width="4"/>
  <path class="crack c2" d="M80 107l9-12-12-8 7-9" fill="none" stroke-width="4"/>
  <path class="crack c3" d="M10 60l16-6 8 10 14-5M150 60l-16 6-8-10-14 5" fill="none" stroke-width="4"/>
</g></svg>`

export const cocoaCrack: MiniGameModule = {
  hint: '連續點可可果（或連按空白鍵、Enter）把它敲開。時間內敲開足夠的數量就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>敲開數量</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad crack-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="敲可可果">
        <p class="crack-status" data-id="status" aria-live="polite">點一下開始敲</p>
        <div class="crack-pod" data-id="pod">${POD_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const pod = find('pod')
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const newNeed = () => P.minHits + Math.floor(Math.random() * (P.maxHits - P.minHits + 1))
      let need = newNeed()
      let hits = 0
      let opened = 0
      let timer: number | undefined
      let endAt = 0

      const score = () => Math.min(100, Math.floor((opened / P.goalCount) * 100))
      const showTime = (ms: number) => {
        find('time').textContent = `${(ms / 1000).toFixed(1)} 秒`
      }

      const draw = () => {
        pod.dataset.crack = String(Math.floor((hits / need) * 4))
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${opened}/${P.goalCount}`
      }

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: opened >= P.goalCount, score: score() })
      }

      // 第一下就開始計時
      const hit = () => {
        if (timer === undefined) {
          endAt = performance.now() + P.durationMs
          timer = window.setInterval(() => {
            const left = Math.max(0, endAt - performance.now())
            showTime(left)
            if (left === 0) finish()
          }, 100)
        }
        hits++
        find('status').textContent = '敲！敲！'
        if (hits >= need) {
          opened++
          hits = 0
          need = newNeed()
          find('status').textContent = '敲開了！下一顆'
        }
        pod.classList.remove('is-hit')
        void pod.offsetWidth // 重新觸發晃動動畫
        pod.classList.add('is-hit')
        draw()
        if (opened >= P.goalCount) finish()
      }

      pad.addEventListener('pointerdown', (e) => e.button === 0 && hit(), options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.code !== 'Space' && e.key !== 'Enter') return
          if ((e.target as Element).closest('button')) return // 保留「離開」鈕的鍵盤操作
          e.preventDefault()
          if (!e.repeat) hit()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      showTime(P.durationMs)
      draw()
    })
  },
}
