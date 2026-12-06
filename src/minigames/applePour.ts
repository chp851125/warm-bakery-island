import { APPLE_POUR_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

export const applePour: MiniGameModule = {
  hint: '按住按鈕（或空白鍵）倒蘋果汁，放開就停。讓果汁停在紅色目標線附近；倒過頭就溢出來囉！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>倒準杯數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>第幾杯</span><b data-id="round"></b></div>
      <div class="pick-pad pour-pad" data-id="pad">
        <div class="pour-glass" role="img" aria-label="玻璃杯">
          <div class="pour-fill" data-id="fill"></div>
          <div class="pour-line" data-id="line"></div>
        </div>
        <button type="button" class="btn pour-btn" data-id="pour" autofocus>按住倒果汁</button>
        <p class="pick-status" data-id="status" aria-live="polite">停在紅線附近</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    find('pour').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let good = 0
      let level = 0
      let target = 0
      let pouring = false
      let locked = false // 結算短暫停頓時不能倒
      let frame = 0
      let last = performance.now()
      let timer: number | undefined

      const score = () => Math.min(100, Math.floor((good / P.goalCount) * 100))
      const draw = () => {
        find('fill').style.height = `${Math.min(100, level)}%`
        find('line').style.bottom = `${target}%`
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${good}/${P.goalCount}`
        find('round').textContent = `${Math.min(round + 1, P.rounds)}/${P.rounds}`
      }
      const finish = () => {
        cancelAnimationFrame(frame)
        clearTimeout(timer)
        listeners.abort()
        resolve({ success: good >= P.goalCount, score: score() })
      }
      const newRound = () => {
        level = 0
        target = P.minTarget + Math.random() * (P.maxTarget - P.minTarget)
        locked = false
        find('status').textContent = '停在紅線附近'
        draw()
      }
      const settle = (overflow: boolean) => {
        pouring = false
        locked = true
        const diff = Math.abs(level - target)
        if (!overflow && diff <= P.tolerance) {
          good++
          find('status').textContent = '剛剛好！'
        } else find('status').textContent = overflow ? '溢出來了！' : level < target ? '還差一點點' : '倒太多了'
        round++
        draw()
        if (round >= P.rounds || good >= P.goalCount) timer = window.setTimeout(finish, 600)
        else timer = window.setTimeout(newRound, 800)
      }
      const down = () => {
        if (!locked) pouring = true
      }
      const up = () => {
        if (pouring) settle(false)
      }
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000)
        last = now
        if (pouring) {
          level += P.fillPerSec * dt
          if (level >= 100) {
            level = 100
            settle(true)
          }
          draw()
        }
        frame = requestAnimationFrame(tick)
      }

      const btn = find('pour')
      btn.addEventListener('pointerdown', (e) => e.button === 0 && down(), options)
      window.addEventListener('pointerup', up, options)
      window.addEventListener('pointercancel', up, options)
      root.addEventListener('keydown', (e) => {
        const k = e as KeyboardEvent
        if (k.code === 'Space' && !k.repeat) {
          k.preventDefault()
          down()
        }
      }, options)
      root.addEventListener('keyup', (e) => {
        if ((e as KeyboardEvent).code === 'Space') up()
      }, options)
      btn.addEventListener('click', (e) => e.detail === 0 && e.preventDefault(), options)
      signal.addEventListener('abort', finish, options)
      newRound()
      frame = requestAnimationFrame(tick)
    })
  },
}
