import { RHYTHM_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const COW = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 22l-6 8 12 2ZM54 22l6 8-12 2Z" fill="#fff"/>
  <rect x="10" y="14" width="44" height="40" rx="18" fill="#fff"/>
  <ellipse cx="32" cy="46" rx="15" ry="9" fill="#f9b4a0"/><path d="M14 18q6-6 10 2" fill="#5a3418"/>
  <g stroke="none"><circle cx="23" cy="32" r="3" fill="#5a3418"/><circle cx="41" cy="32" r="3" fill="#5a3418"/>
  <circle cx="27" cy="46" r="2" fill="#5a3418"/><circle cx="37" cy="46" r="2" fill="#5a3418"/></g></g></svg>`

export const milkRhythm: MiniGameModule = {
  hint: '光圈會慢慢縮小，縮到跟中間的圈一樣大時，點一下母牛（鍵盤：空白鍵）。抓準節拍，擠出更多牛奶！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>擠到牛奶</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>節拍</span><b data-id="beat"></b></div>
      <div class="pick-pad rhythm-pad" data-id="pad">
        <div class="rhythm-stage">
          <span class="rhythm-target"></span><span class="rhythm-ring" data-id="ring" hidden></span>
          <button type="button" class="rhythm-cow" data-id="cow" aria-label="擠牛奶">${COW}</button>
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始擠牛奶</button>
        <p class="pick-status" data-id="status" aria-live="polite">圈圈對準時點一下</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const ring = find('ring')
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const resolved = new Set<number>()
      let hits = 0
      let start = 0
      let frame: number | undefined

      const score = () => Math.min(100, Math.floor((hits / P.goalCount) * 100))
      const arrival = (i: number) => start + i * P.beatMs + P.approachMs
      const draw = (beat: number) => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${hits}/${P.goalCount}`
        find('beat').textContent = `${Math.min(beat + 1, P.beats)}/${P.beats}`
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: hits >= P.goalCount, score: score() })
      }
      const tap = () => {
        if (frame === undefined) return
        const now = performance.now()
        const i = Math.round((now - start - P.approachMs) / P.beatMs)
        if (i < 0 || i >= P.beats || resolved.has(i)) return
        const diff = Math.abs(now - arrival(i))
        if (diff > P.goodMs * 1.6) return // 離太遠的點擊不算（避免誤觸扣到下一拍）
        resolved.add(i)
        if (diff <= P.goodMs) {
          hits++
          find('status').textContent = diff <= P.goodMs / 2 ? '太準了！' : '不錯喔！'
          find('cow').classList.remove('is-bounce')
          void find('cow').offsetWidth
          find('cow').classList.add('is-bounce')
        } else find('status').textContent = diff > 0 && now < arrival(i) ? '太早了！' : '太晚了！'
        draw(i)
        if (hits >= P.goalCount) finish()
      }
      const tick = (now: number) => {
        const i = Math.floor((now - start) / P.beatMs)
        if (i >= P.beats) {
          if (now > arrival(P.beats - 1) + P.goodMs) return finish()
        }
        const cur = Math.max(0, Math.min(i, P.beats - 1))
        const t = (now - (start + cur * P.beatMs)) / P.approachMs // 0 → 1 到達
        const live = t <= 1 + P.goodMs / P.approachMs && !resolved.has(cur)
        ring.hidden = !live
        if (live) ring.style.transform = `translate(-50%,-50%) scale(${P.startScale + (1 - P.startScale) * Math.min(1, t)})`
        for (let k = 0; k < P.beats; k++) {
          if (!resolved.has(k) && now > arrival(k) + P.goodMs) {
            resolved.add(k)
            find('status').textContent = '錯過了！'
          }
        }
        draw(cur)
        frame = requestAnimationFrame(tick)
      }

      find('start').addEventListener('click', () => {
        find('start').hidden = true
        find('cow').focus()
        start = performance.now() + 600
        frame = requestAnimationFrame(tick)
      }, options)
      find('pad').addEventListener('pointerdown', (e) => {
        if (e.button === 0 && !(e.target as HTMLElement).closest('.pick-start')) tap()
      }, options)
      find('cow').addEventListener('click', (e) => e.detail === 0 && tap(), options)
      signal.addEventListener('abort', finish, options)
      draw(0)
    })
  },
}
