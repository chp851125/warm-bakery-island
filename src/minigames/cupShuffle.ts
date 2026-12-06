import { CUP_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const CUP = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M12 56L18 14h28l6 42Z" fill="#e87d5a"/><path d="M15 26h34" fill="none" stroke="#fff3dc"/>
  <g stroke="none"><circle cx="25" cy="40" r="3" fill="#5a3418"/><circle cx="39" cy="40" r="3" fill="#5a3418"/>
  <circle cx="19" cy="46" r="3.5" fill="#fff3dc" opacity=".7"/><circle cx="45" cy="46" r="3.5" fill="#fff3dc" opacity=".7"/></g>
  <path d="M29 46q3 3 6 0" fill="none" stroke-width="2.5"/></g></svg>`
const BALL = `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5"><circle cx="32" cy="38" r="18" fill="#7a4a2b"/>
  <path d="M21 31q3-6 9-6" fill="none" stroke="#f7c873" stroke-linecap="round"/></g></svg>`

export const cupShuffle: MiniGameModule = {
  hint: '先看清楚巧克力球藏在哪個杯子下，杯子會互相交換位置，最後點出藏球的杯子！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>猜中次數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>回合</span><b data-id="round"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="cup-stage" data-id="stage" role="group" aria-label="杯子">
          ${[0, 1, 2].map((i) => `<button type="button" class="cup" data-i="${i}" aria-label="杯子" disabled><span class="cup-ball">${BALL}</span><span class="cup-body">${CUP}</span></button>`).join('')}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始</button>
        <p class="pick-status" data-id="status" aria-live="polite">看好巧克力球在哪裡</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const cups = [...root.querySelectorAll<HTMLButtonElement>('.cup')]
    const slot = [0, 1, 2] // 每個杯子目前在第幾格
    const place = () => cups.forEach((c, i) => c.style.setProperty('--slot', String(slot[i])))
    place()
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const timers = new Set<number>()
      let round = 0
      let correct = 0
      let ball = 0
      let ended = false

      const wait = (ms: number) => new Promise<void>((r) => timers.add(window.setTimeout(r, ms)))
      const score = () => Math.min(100, Math.floor((correct / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${correct}/${P.goalCount}`
        find('round').textContent = `${Math.min(round + 1, P.rounds)}/${P.rounds}`
      }
      const finish = () => {
        ended = true
        timers.forEach(clearTimeout)
        listeners.abort()
        resolve({ success: correct >= P.goalCount, score: score() })
      }
      const lift = (i: number, on: boolean) => cups[i].classList.toggle('is-lifted', on)
      const setPick = (on: boolean) => cups.forEach((c) => (c.disabled = !on))

      const play = async () => {
        find('start').hidden = true
        while (round < P.rounds && correct < P.goalCount && !ended) {
          draw()
          ball = Math.floor(Math.random() * 3)
          cups.forEach((c, i) => {
            c.classList.toggle('has-ball', i === ball)
            lift(i, false)
          })
          find('status').textContent = '看好巧克力球在哪裡'
          await wait(500)
          lift(ball, true)
          await wait(P.revealMs)
          lift(ball, false)
          await wait(400)
          if (ended) return
          find('status').textContent = '交換中……'
          const swaps = Math.min(P.maxSwaps, P.startSwaps + round)
          const ms = Math.max(P.minSwapMs, P.startSwapMs - round * P.speedUpMs)
          cups.forEach((c) => c.style.setProperty('--swap-ms', `${ms}ms`))
          for (let k = 0; k < swaps && !ended; k++) {
            const a = Math.floor(Math.random() * 3)
            let b = Math.floor(Math.random() * 2)
            if (b >= a) b++
            ;[slot[a], slot[b]] = [slot[b], slot[a]]
            place()
            await wait(ms + 60)
          }
          if (ended) return
          find('status').textContent = '球在哪個杯子下？'
          const choice = await new Promise<number>((r) => {
            const pick = (e: Event) => {
              const cup = (e.target as HTMLElement).closest<HTMLButtonElement>('.cup')
              if (!cup) return
              find('stage').removeEventListener('click', pick)
              r(cups.indexOf(cup))
            }
            find('stage').addEventListener('click', pick, options)
            setPick(true)
          })
          setPick(false)
          const good = choice === ball
          if (good) correct++
          lift(ball, true)
          if (!good) lift(choice, true)
          cups[choice].classList.add(good ? 'is-good' : 'is-bad')
          find('status').textContent = good ? '猜對了！' : '猜錯了，球在這裡！'
          round++
          draw()
          await wait(1000)
          cups[choice].classList.remove('is-good', 'is-bad')
        }
        if (!ended) finish()
      }

      find('start').addEventListener('click', () => void play(), options)
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
