import { BERRY_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const art = (body: string) =>
  `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

const FACE = `
  <g stroke="none"><circle cx="25" cy="35" r="3" fill="#5a3418"/><circle cx="39" cy="35" r="3" fill="#5a3418"/></g>
  <path d="M27 41q5 5 10 0" fill="none" stroke-width="3"/>`

const CARDS: readonly { name: string; art: string }[] = [
  {
    name: '草莓',
    art: art(`<path d="M32 58C18 52 7 39 8 27q2-12 24-10q22-2 24 10c1 12-10 25-24 31Z" fill="#e87d5a"/>
      <path d="M18 17l9-3-2-9 7 6 7-6-2 9 9 3q-14 8-28 0Z" fill="#6fae52"/>${FACE}`),
  },
  {
    name: '草莓花',
    art: art(`<g fill="#fff"><circle cx="32" cy="16" r="12"/><circle cx="49" cy="29" r="12"/><circle cx="43" cy="48" r="12"/><circle cx="21" cy="48" r="12"/><circle cx="15" cy="29" r="12"/></g>
      <circle cx="32" cy="35" r="16" fill="#f7c873"/>${FACE}`),
  },
  {
    name: '葉子',
    art: art(`<path d="M10 54Q4 14 56 8q4 46-46 46z" fill="#bfe3a8"/><path d="M5 60l9-8" fill="none"/>${FACE}`),
  },
  {
    name: '小蜜蜂',
    art: art(`<g fill="#fff"><ellipse cx="22" cy="17" rx="10" ry="13"/><ellipse cx="42" cy="17" rx="10" ry="13"/></g>
      <ellipse cx="32" cy="39" rx="25" ry="19" fill="#f7c873"/><path d="M13 27v24M51 27v24" fill="none" stroke-width="5"/>${FACE}`),
  },
  {
    name: '櫻桃',
    art: art(`<path d="M22 28Q28 8 44 6q-4 14-2 24" fill="none"/>
      <circle cx="20" cy="42" r="14" fill="#e87d5a"/><circle cx="44" cy="44" r="14" fill="#e87d5a"/>
      <g stroke="none" fill="#5a3418"><circle cx="15" cy="40" r="2.5"/><circle cx="25" cy="40" r="2.5"/><circle cx="39" cy="42" r="2.5"/><circle cx="49" cy="42" r="2.5"/></g>
      <path d="M17 47q3 3 6 0M41 49q3 3 6 0" fill="none" stroke-width="2.5"/>`),
  },
  {
    name: '小蘑菇',
    art: art(`<path d="M20 34h24l2 22q-14 6-28 0z" fill="#fff3dc"/>
      <path d="M6 34Q8 8 32 8t26 26q-26 8-52 0Z" fill="#f0a95b"/>
      <g stroke="none" fill="#fff"><circle cx="21" cy="21" r="4"/><circle cx="41" cy="18" r="5"/></g>
      <g stroke="none" fill="#5a3418"><circle cx="26" cy="45" r="2.5"/><circle cx="38" cy="45" r="2.5"/></g>
      <path d="M28 50q4 3 8 0" fill="none" stroke-width="2.5"/>`),
  },
]

function shuffledDeck(): number[] {
  const deck = Array.from({ length: P.pairs * 2 }, (_, i) => i % P.pairs)
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export const berryMemory: MiniGameModule = {
  hint: '先記住牌的位置，再一次翻兩張找出相同的圖案（鍵盤：方向鍵選牌，空白鍵或 Enter 翻牌）。時間內全部配對就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>配對數量</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="pick-pad" data-id="pad">
        <div class="pick-grid" role="group" aria-label="草莓牌桌">
          ${'<button type="button" class="pick-cell card"></button>'.repeat(P.pairs * 2)}
        </div>
        <button type="button" class="btn pick-start" data-id="start" autofocus>開始翻牌</button>
        <p class="pick-status" data-id="status" aria-live="polite">開始後會先讓你看一下牌面</p>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const cells = [...root.querySelectorAll<HTMLButtonElement>('.card')]
    pad.style.setProperty('--columns', String(P.columns))
    find('start').focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const deck = shuffledDeck()
      const matched = new Set<number>()
      let open: number[] = [] // 已翻開、尚未配對的牌
      let previewLeft: number = P.previewMs
      let mismatchLeft = 0
      let elapsed = 0
      let frame: number | undefined
      let lastTime = 0

      const pairs = () => matched.size / 2
      const score = () => Math.floor((pairs() / P.pairs) * 100)

      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${pairs()}/${P.pairs}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const show = (index: number, up: boolean) => {
        const card = CARDS[deck[index]]
        const cell = cells[index]
        cell.innerHTML = up ? card.art : ''
        cell.classList.toggle('is-open', up)
        cell.setAttribute('aria-label', `第 ${index + 1} 張，${up ? card.name : '未翻開'}`)
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: pairs() >= P.pairs, score: score() })
      }

      const flip = (index: number) => {
        if (frame === undefined || previewLeft > 0 || open.length >= 2 || open.includes(index) || matched.has(index)) return
        show(index, true)
        open.push(index)
        if (open.length < 2) return
        const [a, b] = open
        if (deck[a] !== deck[b]) {
          mismatchLeft = P.mismatchMs
          find('status').textContent = '不一樣，再記一下'
          return
        }
        for (const i of open) {
          matched.add(i)
          cells[i].classList.add('is-matched')
        }
        open = []
        find('status').textContent = `配到${CARDS[deck[a]].name}了！`
        draw()
        if (pairs() >= P.pairs) finish()
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        if (previewLeft > 0) {
          previewLeft -= dt
          if (previewLeft <= 0) {
            cells.forEach((_, i) => show(i, false))
            find('status').textContent = '開始找成對的牌！'
          }
        } else {
          elapsed += dt
          if (mismatchLeft > 0) {
            mismatchLeft -= dt
            if (mismatchLeft <= 0) {
              open.forEach((i) => show(i, false))
              open = []
            }
          }
        }
        draw()
        if (elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      const begin = () => {
        find('start').hidden = true
        cells.forEach((_, i) => show(i, true))
        find('status').textContent = '記住它們的位置…'
        cells[0].focus()
        lastTime = performance.now()
        frame = requestAnimationFrame(tick)
      }

      const moves: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
      const rows = Math.ceil(cells.length / P.columns)

      cells.forEach((_, i) => show(i, false))
      find('start').addEventListener('click', begin, options)
      cells.forEach((cell, i) => cell.addEventListener('click', () => flip(i), options))
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      pad.addEventListener(
        'keydown',
        (e) => {
          const move = moves[e.key]
          if (!move || frame === undefined) return
          e.preventDefault()
          const from = Math.max(0, cells.indexOf(document.activeElement as HTMLButtonElement))
          const column = Math.min(P.columns - 1, Math.max(0, (from % P.columns) + move[0]))
          const row = Math.min(rows - 1, Math.max(0, Math.floor(from / P.columns) + move[1]))
          cells[Math.min(cells.length - 1, row * P.columns + column)].focus()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
