import { EGG_SORT_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

type Kind = 'white' | 'brown'

const eggArt = (fill: string) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 5c13 0 23 21 23 34 0 13-10 20-23 20S9 52 9 39C9 26 19 5 32 5Z" fill="${fill}"/>
  <g stroke="none"><circle cx="24" cy="35" r="3" fill="#5a3418"/><circle cx="40" cy="35" r="3" fill="#5a3418"/>
  <circle cx="18" cy="42" r="4" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="42" r="4" fill="#e87d5a" opacity=".6"/></g>
  <path d="M27 42q5 5 10 0" fill="none" stroke-width="3"/>
</g></svg>`

const EGGS: Readonly<Record<Kind, { name: string; art: string }>> = {
  white: { name: '白蛋', art: eggArt('#fff') },
  brown: { name: '褐蛋', art: eggArt('#c98a55') },
}

const randomKind = (): Kind => (Math.random() < 0.5 ? 'white' : 'brown')

export const eggSort: MiniGameModule = {
  hint: '最大顆的蛋是下一顆要分的：白蛋放左籃、褐蛋放右籃（點籃子或按 ← → 鍵）。放錯會扣分，時間內分夠就成功！',
  start({ root, signal }) {
    const basket = (kind: Kind, arrow: string) =>
      `<button type="button" class="btn sort-basket" data-kind="${kind}">${EGGS[kind].art}<span>${arrow}</span></button>`
    root.innerHTML = `
      <div class="game-bar"><span>分好數量</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad sort-pad" data-id="pad">
        <div class="sort-queue" data-id="queue" role="img"></div>
        <div class="sort-baskets">${basket('white', '← 白蛋籃')}${basket('brown', '褐蛋籃 →')}</div>
        <p class="pick-status" data-id="status" aria-live="polite">分第一顆蛋就開始計時</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.sort-basket')]
    buttons[0].focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const queue = Array.from({ length: P.preview }, randomKind) // 第 0 顆是目前要分的蛋
      let sorted = 0
      let lockedUntil = 0
      let timer: number | undefined
      let endAt = 0

      const score = () => Math.min(100, Math.floor((sorted / P.goalCount) * 100))
      const showTime = (ms: number) => {
        find('time').textContent = `${(ms / 1000).toFixed(1)} 秒`
      }

      const draw = () => {
        const box = find('queue')
        box.innerHTML = queue.map((k) => `<span>${EGGS[k].art}</span>`).join('')
        box.setAttribute('aria-label', `目前是${EGGS[queue[0]].name}`)
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${sorted}/${P.goalCount}`
      }

      const finish = () => {
        clearInterval(timer)
        listeners.abort()
        resolve({ success: sorted >= P.goalCount, score: score() })
      }

      const sort = (kind: Kind) => {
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
        const good = kind === queue[0]
        if (good) {
          sorted++
          queue.shift()
          queue.push(randomKind())
          find('status').textContent = '放對了！'
        } else {
          sorted = Math.max(0, sorted - P.penalty)
          lockedUntil = now + P.wrongLockMs // 放錯短暫停手，避免亂按過關
          find('status').textContent = `放錯了！扣 ${P.penalty} 分`
        }
        pad.classList.remove('is-bad')
        if (!good) {
          void pad.offsetWidth // 重新觸發閃色動畫
          pad.classList.add('is-bad')
        }
        draw()
        if (sorted >= P.goalCount) finish()
      }

      for (const button of buttons) {
        const kind = button.dataset.kind as Kind
        // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
        button.addEventListener('pointerdown', (e) => e.button === 0 && sort(kind), options)
        button.addEventListener('click', (e) => e.detail === 0 && sort(kind), options)
      }
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.repeat && (e.key === 'Enter' || e.code === 'Space')) e.preventDefault()
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault()
          if (!e.repeat) sort(e.key === 'ArrowLeft' ? 'white' : 'brown')
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      showTime(P.durationMs)
      draw()
    })
  },
}
