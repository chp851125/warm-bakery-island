import { BERRY_ORDER_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const berry = (n: number) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 58C18 52 7 39 8 27q2-12 24-10q22-2 24 10c1 12-10 25-24 31Z" fill="#e87d5a"/>
  <path d="M19 21l7-3 6 4 6-4 7 3q-13 6-26 0Z" fill="#6fae52"/></g>
  <text x="32" y="45" text-anchor="middle" font-size="22" font-weight="900" fill="#fff3dc" stroke="#5a3418" stroke-width="3" paint-order="stroke">${n}</text></svg>`

export const berryOrder: MiniGameModule = {
  hint: '草莓上有編號，從 1 開始照順序一顆一顆點完。點錯會被罰時間，要在時間內完成三回合！',
  start({ root, signal }) {
    const total = P.rounds.reduce((a, b) => a + b, 0)
    root.innerHTML = `
      <div class="game-bar"><span>點好草莓</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>回合</span><b data-id="round"></b><span>剩餘</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${P.columns}" role="group" aria-label="草莓">
          ${'<button type="button" class="pick-cell" aria-label="空格"></button>'.repeat(P.columns * P.rows)}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始</button>
        <p class="pick-status" data-id="status" aria-live="polite">照著編號由小到大點</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const cells = [...root.querySelectorAll<HTMLButtonElement>('.pick-cell')]
    const numbers: number[] = cells.map(() => 0)
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let next = 1
      let done = 0
      let elapsed = 0
      let frame: number | undefined
      let lastTime = 0
      let pause = 0 // 回合切換的短暫停頓

      const score = () => Math.min(100, Math.floor((done / total) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${done}/${total}`
        find('round').textContent = `${Math.min(round + 1, P.rounds.length)}/${P.rounds.length}`
        find('time').textContent = `${(Math.max(0, P.timeMs - elapsed) / 1000).toFixed(1)} 秒`
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: done >= total, score: score() })
      }
      const layout = () => {
        const count = P.rounds[round]
        const slots = cells.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, count)
        numbers.fill(0)
        slots.forEach((cell, k) => (numbers[cell] = k + 1))
        cells.forEach((c, i) => {
          c.classList.remove('is-good', 'is-bad')
          c.innerHTML = numbers[i] ? berry(numbers[i]) : ''
          c.setAttribute('aria-label', numbers[i] ? `草莓 ${numbers[i]} 號` : '空格')
        })
        next = 1
      }
      const press = (i: number) => {
        if (frame === undefined || pause > 0 || !numbers[i]) return
        const cell = cells[i]
        cell.classList.remove('is-good', 'is-bad')
        void cell.offsetWidth
        if (numbers[i] !== next) {
          elapsed += P.penaltyMs
          cell.classList.add('is-bad')
          find('status').textContent = `要先點 ${next} 號！罰 ${P.penaltyMs / 1000} 秒`
          draw()
          if (elapsed >= P.timeMs) finish()
          return
        }
        numbers[i] = 0
        cell.innerHTML = ''
        cell.setAttribute('aria-label', '空格')
        cell.classList.add('is-good')
        next++
        done++
        find('status').textContent = '好棒，繼續！'
        if (next > P.rounds[round]) {
          round++
          if (round >= P.rounds.length) {
            draw()
            return finish()
          }
          find('status').textContent = '這一回合完成！'
          pause = 600
        }
        draw()
      }
      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        if (pause > 0) {
          pause -= dt
          if (pause <= 0) {
            pause = 0
            layout()
          }
        } else elapsed += dt
        draw()
        if (elapsed >= P.timeMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      find('start').addEventListener('click', () => {
        find('start').hidden = true
        layout()
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }, options)
      cells.forEach((cell, i) => {
        cell.addEventListener('pointerdown', (e) => e.button === 0 && press(i), options)
        cell.addEventListener('click', (e) => e.detail === 0 && press(i), options)
      })
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
