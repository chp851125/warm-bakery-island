import { EGG_COUNT_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const EGG_ART = `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 4c9 0 16 15 16 23 0 9-7 15-16 15S4 36 4 27C4 19 11 4 20 4Z" fill="#fff" stroke="#5a3418" stroke-width="3"/>
  <g fill="#e87d5a" opacity=".6"><circle cx="11" cy="30" r="3"/><circle cx="29" cy="30" r="3"/></g><g fill="#5a3418"><circle cx="15" cy="27" r="2"/><circle cx="25" cy="27" r="2"/></g></svg>`

export const eggCount: MiniGameModule = {
  hint: '雞窩裡的蛋只會亮一下下！記住有幾顆，再從下面選出正確的數字。答對夠多回合就成功。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>答對回合</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>回合</span><b data-id="round"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${P.columns}" data-id="nest" aria-label="雞窩"></div>
        <p class="pick-status" data-id="status" aria-live="polite"></p>
        <div class="pick-grid" style="--columns:4" data-id="answers" role="group" aria-label="選擇數量"></div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const nest = find('nest')
    const answers = find('answers')

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let correct = 0
      let answer = 0
      let timer: number | undefined
      let open = false

      const score = () => Math.min(100, Math.floor((correct / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${correct}/${P.goalCount}`
        find('round').textContent = `${Math.min(round + 1, P.rounds)}/${P.rounds}`
      }

      const finish = () => {
        clearTimeout(timer)
        listeners.abort()
        resolve({ success: correct >= P.goalCount, score: score() })
      }

      const nextRound = () => {
        if (round >= P.rounds || correct >= P.goalCount) return finish()
        open = false
        const max = Math.min(P.maxEggs, P.startEggs + Math.floor(round / 2))
        answer = P.startEggs + Math.floor(Math.random() * (max - P.startEggs + 1))
        const spots = Array.from({ length: P.columns * P.rows }, (_, i) => i).sort(() => Math.random() - 0.5)
        const lit = new Set(spots.slice(0, answer))
        nest.innerHTML = Array.from({ length: P.columns * P.rows }, (_, i) => `<div class="pick-cell nest-cell">${lit.has(i) ? EGG_ART : ''}</div>`).join('')
        answers.innerHTML = ''
        find('status').textContent = '記住有幾顆蛋！'
        draw()
        timer = window.setTimeout(() => {
          nest.querySelectorAll('svg').forEach((s) => s.remove())
          const choices = new Set([answer])
          while (choices.size < 4) choices.add(Math.max(1, answer + Math.floor(Math.random() * 7) - 3))
          answers.innerHTML = [...choices]
            .sort((a, b) => a - b)
            .map((n) => `<button type="button" class="pick-cell" data-n="${n}"><b>${n}</b></button>`)
            .join('')
          find('status').textContent = '剛剛有幾顆蛋？'
          open = true
        }, P.showMs - Math.min(400, round * 60))
      }

      answers.addEventListener(
        'click',
        (e) => {
          const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-n]')
          if (!button || !open) return
          open = false
          const good = Number(button.dataset.n) === answer
          if (good) correct++
          button.classList.add(good ? 'is-good' : 'is-bad')
          find('status').textContent = good ? '答對了！' : `是 ${answer} 顆喔`
          round++
          draw()
          timer = window.setTimeout(nextRound, 700)
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      nextRound()
    })
  },
}
