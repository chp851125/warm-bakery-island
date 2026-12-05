import { SIFTING_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

type Kind = 'stone' | 'leaf' | 'flour'

const art = (body: string) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

const ITEMS: Readonly<Record<Kind, { name: string; art: string }>> = {
  stone: {
    name: '小石子',
    art: art(`
      <path d="M8 46l6-24 18-11 19 9 6 23-13 11H18z" fill="#a89a8e"/>
      <path d="M19 27l11 5M45 27l-11 5M26 46q6-5 12 0" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#5a3418"><circle cx="25" cy="36" r="3"/><circle cx="39" cy="36" r="3"/></g>`),
  },
  leaf: {
    name: '葉子',
    art: art(`
      <path d="M10 54Q4 14 56 8q4 46-46 46z" fill="#6fae52"/>
      <path d="M5 60l9-8M42 21l-6 6" fill="none" stroke-width="3"/>
      <path d="M24 39q6 8 13-1" fill="none" stroke-width="3"/>
      <g stroke="none" fill="#5a3418"><circle cx="23" cy="31" r="3"/><circle cx="37" cy="30" r="3"/></g>`),
  },
  flour: {
    name: '麵粉塊',
    art: art(`
      <path d="M15 52Q2 48 8 36q-1-13 13-13 3-13 17-10 12 2 11 14 12 4 8 15-1 11-14 10z" fill="#fff"/>
      <path d="M27 41q5 5 10 0" fill="none" stroke-width="3"/>
      <g stroke="none"><circle cx="24" cy="35" r="3" fill="#5a3418"/><circle cx="40" cy="35" r="3" fill="#5a3418"/>
      <circle cx="18" cy="42" r="4" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="42" r="4" fill="#e87d5a" opacity=".6"/></g>`),
  },
}

export const sifting: MiniGameModule = {
  hint: '點掉混進麵粉的小石子和葉子，點到麵粉塊會扣分（鍵盤：方向鍵選格子，空白鍵或 Enter 挑掉）。時間內挑夠就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>挑出雜質</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" role="group" aria-label="麵粉篩">
          ${'<button type="button" class="pick-cell" aria-label="空格"></button>'.repeat(P.columns * P.rows)}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始篩麵粉</button>
        <p class="pick-status" data-id="status" aria-live="polite">石子和葉子要挑掉，麵粉要留下</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const cells = [...root.querySelectorAll<HTMLButtonElement>('.pick-cell')]
    pad.style.setProperty('--columns', String(P.columns))
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const items: ({ kind: Kind; expires: number } | null)[] = cells.map(() => null)
      let picked = 0
      let elapsed = 0
      let nextSpawn = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((picked / P.goalCount) * 100))

      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${picked}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: picked >= P.goalCount, score: score() })
      }

      const place = (index: number, kind: Kind | null) => {
        items[index] = kind && { kind, expires: elapsed + P.lifeMs }
        cells[index].innerHTML = kind ? ITEMS[kind].art : ''
        cells[index].setAttribute('aria-label', kind ? ITEMS[kind].name : '空格')
      }

      const spawn = () => {
        const empty = cells.map((_, i) => i).filter((i) => !items[i])
        if (empty.length === 0) return
        const index = empty[Math.floor(Math.random() * empty.length)]
        const kind: Kind = Math.random() < P.flourChance ? 'flour' : Math.random() < 0.5 ? 'stone' : 'leaf'
        cells[index].classList.remove('is-good', 'is-bad')
        place(index, kind)
      }

      const pick = (index: number) => {
        const item = items[index]
        if (frame === undefined || !item) return
        const bad = item.kind === 'flour'
        picked = bad ? Math.max(0, picked - P.penalty) : picked + 1
        find('status').textContent = bad ? `那是麵粉！扣 ${P.penalty} 分` : `挑掉${ITEMS[item.kind].name}了！`
        place(index, null)
        cells[index].classList.remove('is-good', 'is-bad')
        void cells[index].offsetWidth // 重新觸發閃色動畫
        cells[index].classList.add(bad ? 'is-bad' : 'is-good')
        draw()
        if (picked >= P.goalCount) finish()
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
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

      // 按下開始鈕才計時
      const begin = () => {
        find('start').hidden = true
        cells[0].focus()
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }

      const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

      find('start').addEventListener('click', begin, options)
      cells.forEach((cell, i) => {
        // 指標按下即判定；click 只處理鍵盤觸發（detail 為 0）
        cell.addEventListener('pointerdown', (e) => e.button === 0 && pick(i), options)
        cell.addEventListener('click', (e) => e.detail === 0 && pick(i), options)
      })
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      pad.addEventListener(
        'keydown',
        (e) => {
          if (e.repeat && (e.key === 'Enter' || e.code === 'Space')) e.preventDefault()
          const move = moves[e.key]
          if (!move || frame === undefined) return
          e.preventDefault()
          const from = Math.max(0, cells.indexOf(document.activeElement as HTMLButtonElement))
          const column = Math.min(P.columns - 1, Math.max(0, (from % P.columns) + move[0]))
          const row = Math.min(P.rows - 1, Math.max(0, Math.floor(from / P.columns) + move[1]))
          cells[row * P.columns + column].focus()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
