import { MOUSE_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

type Kind = 'mouse' | 'bunny'

const art = (body: string) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`
const faceArt = `<g stroke="none"><circle cx="24" cy="38" r="3" fill="#5a3418"/><circle cx="40" cy="38" r="3" fill="#5a3418"/>
  <circle cx="18" cy="45" r="4" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="45" r="4" fill="#e87d5a" opacity=".6"/></g>
  <path d="M28 45q4 4 8 0" fill="none" stroke-width="2.5"/>`

const HOLE = art('<ellipse cx="32" cy="46" rx="24" ry="11" fill="#7a4a2b"/>')
const ITEMS: Readonly<Record<Kind, { name: string; art: string }>> = {
  mouse: {
    name: '偷麵粉的小鼠',
    art: art(`<ellipse cx="32" cy="52" rx="24" ry="9" fill="#7a4a2b"/>
      <circle cx="14" cy="22" r="9" fill="#d9c7b8"/><circle cx="50" cy="22" r="9" fill="#d9c7b8"/>
      <path d="M32 14c14 0 22 10 22 24 0 10-8 14-22 14S10 48 10 38c0-14 8-24 22-24Z" fill="#d9c7b8"/>
      <path d="M30 42h4l-2 3Z" fill="#e87d5a" stroke-width="2"/>${faceArt}`),
  },
  bunny: {
    name: '小白兔',
    art: art(`<ellipse cx="32" cy="52" rx="24" ry="9" fill="#7a4a2b"/>
      <path d="M18 24q-6-20 4-20t6 20ZM36 24q-2-20 6-20t6 20Z" fill="#fff"/>
      <path d="M32 18c14 0 22 10 22 22 0 9-8 12-22 12S10 49 10 40c0-12 8-22 22-22Z" fill="#fff"/>${faceArt}`),
  },
}

export const mouseWhack: MiniGameModule = {
  hint: '小鼠從洞裡探頭偷麵粉，快點掉牠！點到可愛的小白兔會扣分。時間內趕走夠多隻就成功。',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>趕走小鼠</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" style="--columns:${P.columns}" role="group" aria-label="麵粉倉庫的洞">
          ${`<button type="button" class="pick-cell hole" aria-label="空洞">${HOLE}</button>`.repeat(P.columns * P.rows)}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始趕小鼠</button>
        <p class="pick-status" data-id="status" aria-live="polite">只趕小鼠，別碰小白兔</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const cells = [...root.querySelectorAll<HTMLButtonElement>('.pick-cell')]
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const items: ({ kind: Kind; expires: number } | null)[] = cells.map(() => null)
      let caught = 0
      let elapsed = 0
      let nextSpawn = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((caught / P.goalCount) * 100))
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${caught}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }
      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: caught >= P.goalCount, score: score() })
      }
      const place = (i: number, kind: Kind | null) => {
        items[i] = kind && { kind, expires: elapsed + P.lifeMs }
        cells[i].innerHTML = kind ? ITEMS[kind].art : HOLE
        cells[i].setAttribute('aria-label', kind ? ITEMS[kind].name : '空洞')
      }
      const spawn = () => {
        const empty = cells.map((_, i) => i).filter((i) => !items[i])
        if (empty.length === 0) return
        const i = empty[Math.floor(Math.random() * empty.length)]
        cells[i].classList.remove('is-good', 'is-bad')
        place(i, Math.random() < P.friendChance ? 'bunny' : 'mouse')
      }
      const whack = (i: number) => {
        const item = items[i]
        if (frame === undefined || !item) return
        const bad = item.kind === 'bunny'
        caught = bad ? Math.max(0, caught - P.penalty) : caught + 1
        find('status').textContent = bad ? `那是小白兔！扣 ${P.penalty} 分` : '趕走一隻小鼠！'
        place(i, null)
        void cells[i].offsetWidth // 重新觸發閃色動畫
        cells[i].classList.add(bad ? 'is-bad' : 'is-good')
        draw()
        if (caught >= P.goalCount) finish()
      }
      const tick = (now: number) => {
        elapsed += Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        items.forEach((item, i) => {
          if (item && elapsed >= item.expires) place(i, null)
        })
        if (elapsed >= nextSpawn) {
          spawn()
          nextSpawn += P.spawnMs
        }
        draw()
        if (elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      find('start').addEventListener('click', () => {
        find('start').hidden = true
        cells[0].focus()
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }, options)
      cells.forEach((cell, i) => {
        cell.addEventListener('pointerdown', (e) => e.button === 0 && whack(i), options)
        cell.addEventListener('click', (e) => e.detail === 0 && whack(i), options)
      })
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
