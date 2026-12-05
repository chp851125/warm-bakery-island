import { PIPING_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const CREAMS = [
  { name: '草莓奶油', fill: '#f6a5c0' },
  { name: '抹茶奶油', fill: '#bfe3a8' },
  { name: '南瓜奶油', fill: '#f0a95b' },
  { name: '巧克力奶油', fill: '#a8704a' },
]

const creamArt = (fill: string) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 56q-8-14 10-17q-8-13 9-15q-3-10 7-18q-1 9 7 14q10 7 1 18q18 4 10 18Z" fill="${fill}"/>
  <g stroke="none"><circle cx="25" cy="44" r="2.5" fill="#5a3418"/><circle cx="39" cy="44" r="2.5" fill="#5a3418"/>
  <circle cx="18" cy="49" r="3.5" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="49" r="3.5" fill="#e87d5a" opacity=".6"/></g>
  <path d="M28 49q4 4 8 0" fill="none" stroke-width="2"/>
</g></svg>`

const randomCream = () => Math.floor(Math.random() * CREAMS.length)

export const pipingMemory: MiniGameModule = {
  hint: '記住奶油亮起的順序，再照樣點一次（或按 1–4 鍵）。順序越來越長，只能失誤一次，全部回合過關才算成功！',
  start({ root, signal }) {
    const pads = CREAMS.map(
      (c, i) => `<button type="button" class="btn piping-cream" data-index="${i}">${creamArt(c.fill)}<span>${i + 1} ${c.name}</span></button>`,
    ).join('')
    root.innerHTML = `
      <div class="game-bar"><span>完成回合</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>失誤機會</span><b data-id="lives"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="piping-grid">${pads}</div>
        <p class="pick-status" data-id="status" aria-live="polite">看仔細喔……</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('.piping-cream')]
    buttons[0].focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const sequence = Array.from({ length: P.startLength }, randomCream)
      let rounds = 0
      let lives: number = P.lives
      let input = 0 // 玩家這回合已答對幾個
      let listening = false
      const timers = new Set<number>()

      const later = (ms: number, run: () => void) => {
        const id = window.setTimeout(() => {
          timers.delete(id)
          run()
        }, ms)
        timers.add(id)
      }

      const score = () => Math.min(100, Math.floor((rounds / P.rounds) * 100))

      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${rounds}/${P.rounds}`
        find('lives').textContent = `${lives} 次`
        pad.classList.toggle('is-showing', !listening)
      }

      const flash = (index: number, ms: number) => {
        const button = buttons[index]
        button.classList.add('is-lit')
        later(ms, () => button.classList.remove('is-lit'))
      }

      // 示範目前的順序，播完才開放輸入
      const show = (message: string) => {
        listening = false
        input = 0
        find('status').textContent = message
        draw()
        const flashMs = Math.max(P.minFlashMs, P.flashMs - rounds * P.flashStepMs)
        sequence.forEach((index, i) => later(P.leadMs + i * (flashMs + P.gapMs), () => flash(index, flashMs)))
        later(P.leadMs + sequence.length * (flashMs + P.gapMs), () => {
          listening = true
          find('status').textContent = `換你了！依序點 ${sequence.length} 個`
          draw()
        })
      }

      const finish = () => {
        for (const id of timers) clearTimeout(id)
        listeners.abort()
        resolve({ success: rounds >= P.rounds, score: score() })
      }

      const choose = (index: number) => {
        if (!listening) return
        if (index !== sequence[input]) {
          listening = false
          pad.classList.remove('is-bad')
          void pad.offsetWidth // 重新觸發閃色動畫
          pad.classList.add('is-bad')
          if (lives === 0) {
            finish()
            return
          }
          lives--
          show('點錯了！再看一次')
          return
        }
        flash(index, P.pressMs)
        input++
        if (input < sequence.length) return
        listening = false
        rounds++
        draw()
        if (rounds >= P.rounds) {
          finish()
          return
        }
        sequence.push(randomCream())
        show('答對了！下一回合')
      }

      for (const button of buttons) {
        const index = Number(button.dataset.index)
        // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
        button.addEventListener('pointerdown', (e) => e.button === 0 && choose(index), options)
        button.addEventListener('click', (e) => e.detail === 0 && choose(index), options)
      }
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.repeat && (e.key === 'Enter' || e.code === 'Space')) e.preventDefault()
          const index = Number(e.key) - 1
          if (!e.repeat && buttons[index]) choose(index)
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      show('看仔細喔……')
    })
  },
}
