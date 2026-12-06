import { HONEY_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const FLOWER_ART = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3">
  <g fill="#fff"><circle cx="32" cy="15" r="12"/><circle cx="49" cy="27" r="12"/><circle cx="42" cy="48" r="12"/><circle cx="22" cy="48" r="12"/><circle cx="15" cy="27" r="12"/></g>
  <circle cx="32" cy="33" r="15" fill="#f7c873"/>
</g></svg>`

// 打散 1～n
function shuffled(n: number): number[] {
  const list = Array.from({ length: n }, (_, i) => i + 1)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

export const honeyFlower: MiniGameModule = {
  hint: '照數字從小到大點花朵採蜜，整片採完會換下一片。點錯會扣時間，時間內採夠就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>採蜜朵數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${P.columns}" role="group" aria-label="花田">
          ${'<button type="button" class="pick-cell flower"></button>'.repeat(P.flowers)}
        </div>
        <p class="pick-status" data-id="status" aria-live="polite">點 1 號花就開始計時</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.flower')]
    buttons[0].focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let next = 1
      let picked = 0
      let timer: number | undefined
      let endAt = 0

      const score = () => Math.min(100, Math.floor((picked / P.goalCount) * 100))
      const timeLeft = () => Math.max(0, endAt - performance.now())
      const showTime = (ms: number) => {
        find('time').textContent = `${(ms / 1000).toFixed(1)} 秒`
      }

      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${picked}/${P.goalCount}`
      }

      const plant = () => {
        next = 1
        shuffled(P.flowers).forEach((n, i) => {
          const button = buttons[i]
          button.innerHTML = `${FLOWER_ART}<b>${n}</b>`
          button.dataset.n = String(n)
          button.setAttribute('aria-label', `${n} 號花`)
          button.disabled = false
        })
      }

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: picked >= P.goalCount, score: score() })
      }

      const tap = (button: HTMLButtonElement) => {
        if (button.disabled) return
        const good = Number(button.dataset.n) === next
        if (timer === undefined) {
          if (!good) return
          endAt = performance.now() + P.durationMs
          timer = window.setInterval(() => {
            showTime(timeLeft())
            if (timeLeft() === 0) finish()
          }, 100)
        }
        button.classList.remove('is-bad')
        if (good) {
          picked++
          next++
          button.disabled = true
          find('status').textContent = `採到了！接著找 ${next} 號`
          if (next > P.flowers) {
            plant()
            find('status').textContent = '換一片花田！從 1 號開始'
          }
        } else {
          endAt -= P.penaltyMs
          void button.offsetWidth // 重新觸發閃色動畫
          button.classList.add('is-bad')
          find('status').textContent = `要找 ${next} 號！扣 ${P.penaltyMs / 1000} 秒`
        }
        draw()
        if (picked >= P.goalCount) finish()
      }

      for (const button of buttons) {
        // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
        button.addEventListener('pointerdown', (e) => e.button === 0 && tap(button), options)
        button.addEventListener('click', (e) => e.detail === 0 && tap(button), options)
      }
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
      plant()
      draw()
    })
  },
}
