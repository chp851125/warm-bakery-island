import { BELL_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const BELL_ART = (ring: boolean) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M12 46q2-26 20-30q18 4 20 30z" fill="${ring ? '#f7c873' : '#d9c7b0'}"/>
  <rect x="8" y="46" width="48" height="7" rx="3.5" fill="${ring ? '#f0a95b' : '#b9a58c'}"/>
  <circle cx="32" cy="58" r="3.5" fill="#5a3418"/>
  <g stroke="none"><circle cx="26" cy="35" r="2.5" fill="#5a3418"/><circle cx="38" cy="35" r="2.5" fill="#5a3418"/></g>
  <path d="${ring ? 'M27 40q5 6 10 0' : 'M28 42h8'}" fill="none" stroke-width="2"/>
  ${ring ? '<path d="M6 18l6 4M58 18l-6 4M32 5v6" fill="none"/>' : ''}
</g></svg>`

export const ovenBell: MiniGameModule = {
  hint: '盯著烤爐小鈴，變成黃色「叮！」的瞬間馬上點它（或按空白鍵）。太早按會算失誤，反應夠快的回合夠多就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>叮到次數</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>回合</span><b data-id="round"></b></div>
      <div class="catch-pad bell-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="烤爐小鈴">
        <div class="bell-art" data-id="art"></div>
        <p class="crack-status" data-id="status" aria-live="polite"></p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let hits = 0
      let ringAt = 0 // 0 表示還沒響
      let timer: number | undefined

      const score = () => Math.min(100, Math.floor((hits / P.goalCount) * 100))
      const draw = (ring: boolean, text: string) => {
        find('art').innerHTML = BELL_ART(ring)
        find('status').textContent = text
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${hits}/${P.goalCount}`
        find('round').textContent = `${Math.min(round + 1, P.rounds)}/${P.rounds}`
      }

      const finish = () => {
        clearTimeout(timer)
        listeners.abort()
        resolve({ success: hits >= P.goalCount, score: score() })
      }

      const next = (text: string) => {
        round++
        if (round >= P.rounds || hits >= P.goalCount) return finish()
        ringAt = 0
        draw(false, `${text}　等小鈴響……`)
        timer = window.setTimeout(
          () => {
            ringAt = performance.now()
            draw(true, '叮！快點！')
            timer = window.setTimeout(() => ringAt && next('太慢了！'), P.windowMs)
          },
          P.minWaitMs + Math.random() * (P.maxWaitMs - P.minWaitMs),
        )
      }

      const tap = () => {
        if (round >= P.rounds) return
        clearTimeout(timer)
        if (ringAt === 0) return next('太早了！')
        if (performance.now() - ringAt <= P.windowMs) {
          hits++
          next('叮到了！')
        } else next('太慢了！')
      }

      pad.addEventListener('pointerdown', (e) => e.button === 0 && tap(), options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.code === 'Space' || e.key === 'Enter') {
            e.preventDefault()
            if (!e.repeat) tap()
          }
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      round = -1
      next('準備好了嗎？')
    })
  },
}
