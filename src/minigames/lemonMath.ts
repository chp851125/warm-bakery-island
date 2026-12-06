import { LEMON_MATH_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

// 題目隨題號變難：先加法、再減法、最後乘法
function makeQuestion(index: number): { text: string; answer: number } {
  const kind = index < 4 ? 0 : index < 7 ? 1 : 2
  if (kind === 0) {
    const a = rand(2, 12), b = rand(2, 9)
    return { text: `${a} + ${b}`, answer: a + b }
  }
  if (kind === 1) {
    const a = rand(10, 20), b = rand(3, 9)
    return { text: `${a} − ${b}`, answer: a - b }
  }
  const a = rand(2, 6), b = rand(2, 6)
  return { text: `${a} × ${b}`, answer: a * b }
}

export const lemonMath: MiniGameModule = {
  hint: '檸檬攤客人在等你算帳！從三個答案中點出正確的，答錯會被扣時間。時間內答對夠多題就成功。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>答對</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><progress data-id="time" max="100" value="100"></progress></div>
      <div class="pick-pad" data-id="pad">
        <p class="math-question" data-id="question" aria-live="polite"></p>
        <div class="math-choices" data-id="choices">
          <button type="button" class="btn" data-choice="0"></button>
          <button type="button" class="btn" data-choice="1"></button>
          <button type="button" class="btn" data-choice="2"></button>
        </div>
        <p class="pick-status" data-id="status" aria-live="polite">選出正確答案</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-choice]')]
    buttons[0].focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let index = 0
      let correct = 0
      let elapsed = 0
      let answer = 0
      let frame = 0
      let lastTime = performance.now()

      const score = () => Math.min(100, Math.floor((correct / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${correct}/${P.goalCount}`
        find<HTMLProgressElement>('time').value = Math.max(0, (1 - elapsed / P.timeMs) * 100)
      }
      const finish = () => {
        cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: correct >= P.goalCount, score: score() })
      }
      const next = () => {
        const q = makeQuestion(index)
        answer = q.answer
        const pool = new Set<number>([answer])
        while (pool.size < 3) {
          const wrong = answer + rand(-4, 4)
          if (wrong > 0) pool.add(wrong)
        }
        const list = [...pool].sort(() => Math.random() - 0.5)
        find('question').textContent = `${q.text} = ？`
        buttons.forEach((b, i) => {
          b.textContent = String(list[i])
          b.dataset.value = String(list[i])
        })
      }
      const choose = (b: HTMLButtonElement) => {
        if (Number(b.dataset.value) === answer) {
          correct++
          find('status').textContent = '答對了！'
        } else {
          elapsed += P.penaltyMs
          find('status').textContent = `答錯了，扣 ${P.penaltyMs / 1000} 秒`
        }
        index++
        draw()
        if (correct >= P.goalCount || index >= P.questions || elapsed >= P.timeMs) return finish()
        next()
      }
      const tick = (now: number) => {
        elapsed += Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        draw()
        if (elapsed >= P.timeMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      buttons.forEach((b) => b.addEventListener('click', () => choose(b), options))
      root.addEventListener('keydown', (e) => {
        const i = Number((e as KeyboardEvent).key) - 1
        if (i >= 0 && i < 3) choose(buttons[i])
      }, options)
      signal.addEventListener('abort', finish, options)
      next()
      draw()
      frame = requestAnimationFrame(tick)
    })
  },
}
