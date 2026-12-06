import { MILK_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const BOTTLE_ART = `<svg viewBox="0 0 48 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M15 14V6h18v8l8 12v32q0 3-3 3H10q-3 0-3-3V26Z" fill="#fff"/>
  <rect x="13" y="2" width="22" height="9" rx="4" fill="#9fd0e4"/>
  <path d="M17 38h.1M31 38h.1M19 45q5 5 10 0" fill="none"/>
</g></svg>`

interface Round {
  volumes: number[]
  target: number
}

// 先抽瓶子，再從中挑幾瓶加總當目標，保證一定湊得出來
function newRound(): Round {
  const volumes = Array.from({ length: P.bottles }, () => 1 + Math.floor(Math.random() * P.maxVolume))
  const count = P.minPick + Math.floor(Math.random() * (P.maxPick - P.minPick + 1))
  const rest = [...volumes]
  let target = 0
  for (let i = 0; i < count; i++) target += rest.splice(Math.floor(Math.random() * rest.length), 1)[0]
  return { volumes, target }
}

export const milkMix: MiniGameModule = {
  hint: '點幾瓶牛奶倒進桶子，公升數加起來要剛好等於目標（再點一次可收回）。超過就整桶重來，時間內裝好足夠桶數就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>裝好桶數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <p class="milk-target" data-id="target" aria-live="polite"></p>
        <div class="pick-grid" style="--columns:3" role="group" aria-label="牛奶瓶">
          ${'<button type="button" class="pick-cell milk-bottle"></button>'.repeat(P.bottles)}
        </div>
        <p class="pick-status" data-id="status" aria-live="polite">點第一瓶就開始計時</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.milk-bottle')]
    buttons[0].focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = newRound()
      const picked = new Set<number>()
      let filled = 0
      let lockedUntil = 0
      let timer: number | undefined
      let endAt = 0

      const score = () => Math.min(100, Math.floor((filled / P.goalCount) * 100))
      const showTime = (ms: number) => {
        find('time').textContent = `${(ms / 1000).toFixed(1)} 秒`
      }
      const total = () => [...picked].reduce((sum, i) => sum + round.volumes[i], 0)

      const draw = () => {
        buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(picked.has(i))))
        find('target').textContent = `目標 ${round.target} 公升・桶裡 ${total()} 公升`
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${filled}/${P.goalCount}`
      }

      const fill = () => {
        buttons.forEach((b, i) => {
          b.innerHTML = `${BOTTLE_ART}<span>${round.volumes[i]} 公升</span>`
        })
      }

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: filled >= P.goalCount, score: score() })
      }

      const toggle = (index: number) => {
        const now = performance.now()
        if (now < lockedUntil) return
        if (timer === undefined) {
          endAt = now + P.durationMs
          timer = window.setInterval(() => {
            const left = Math.max(0, endAt - performance.now())
            showTime(left)
            if (left === 0) finish()
          }, 100)
        }
        if (!picked.delete(index)) picked.add(index)
        const sum = total()
        pad.classList.remove('is-bad')
        if (sum === round.target) {
          filled++
          picked.clear()
          round = newRound()
          fill()
          find('status').textContent = '剛好裝滿！下一桶'
        } else if (sum > round.target) {
          picked.clear()
          lockedUntil = now + P.wrongLockMs
          void pad.offsetWidth // 重新觸發閃色動畫
          pad.classList.add('is-bad')
          find('status').textContent = '滿出來了！重新倒'
        } else {
          find('status').textContent = `還差 ${round.target - sum} 公升`
        }
        draw()
        if (filled >= P.goalCount) finish()
      }

      buttons.forEach((button, i) => {
        // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
        button.addEventListener('pointerdown', (e) => e.button === 0 && toggle(i), options)
        button.addEventListener('click', (e) => e.detail === 0 && toggle(i), options)
      })
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.repeat && (e.key === 'Enter' || e.code === 'Space')) e.preventDefault()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      showTime(P.durationMs)
      fill()
      draw()
    })
  },
}
