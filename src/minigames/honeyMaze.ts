import { HONEY_MAZE_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

interface Maze {
  n: number
  right: boolean[][] // 該格右邊是否有牆
  down: boolean[][] // 該格下方是否有牆
}

// 遞迴回溯法產生迷宮
function makeMaze(n: number): Maze {
  const right = Array.from({ length: n }, () => Array<boolean>(n).fill(true))
  const down = Array.from({ length: n }, () => Array<boolean>(n).fill(true))
  const seen = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  const stack: [number, number][] = [[0, 0]]
  seen[0][0] = true
  while (stack.length) {
    const [x, y] = stack[stack.length - 1]
    const near = ([[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
      .map(([dx, dy]) => [x + dx, y + dy, dx, dy] as const)
      .filter(([nx, ny]) => nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny][nx])
    if (!near.length) {
      stack.pop()
      continue
    }
    const [nx, ny, dx, dy] = near[Math.floor(Math.random() * near.length)]
    if (dx === 1) right[y][x] = false
    else if (dx === -1) right[ny][nx] = false
    else if (dy === 1) down[y][x] = false
    else down[ny][nx] = false
    seen[ny][nx] = true
    stack.push([nx, ny])
  }
  return { n, right, down }
}

const U = 20 // 一格的 SVG 邊長

function mazeSvg(m: Maze): string {
  const size = m.n * U
  let walls = `<rect x="0" y="0" width="${size}" height="${size}" fill="#fff3dc"/>`
  let lines = `M0 0H${size}V${size}H0Z`
  for (let y = 0; y < m.n; y++)
    for (let x = 0; x < m.n; x++) {
      if (m.right[y][x] && x < m.n - 1) lines += `M${(x + 1) * U} ${y * U}v${U}`
      if (m.down[y][x] && y < m.n - 1) lines += `M${x * U} ${(y + 1) * U}h${U}`
    }
  const goal = `<g transform="translate(${(m.n - 1) * U + U / 2} ${(m.n - 1) * U + U / 2})"><circle r="6" fill="#e87d5a"/><circle r="2.4" fill="#f7c873"/></g>`
  return `<svg viewBox="-2 -2 ${size + 4} ${size + 4}" class="maze-svg" aria-hidden="true">${walls}
    <path d="${lines}" fill="none" stroke="#7a4a2b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${goal}
    <g data-id="bee" class="maze-bee"><circle r="6.2" fill="#f7c873" stroke="#5a3418" stroke-width="1.8"/>
      <path d="M-2.4 -5.6v11.2M2.4 -5.6v11.2" stroke="#5a3418" stroke-width="1.6"/>
      <circle cx="-2.2" cy="-1" r="1" fill="#5a3418"/><circle cx="2.2" cy="-1" r="1" fill="#5a3418"/></g></svg>`
}

export const honeyMaze: MiniGameModule = {
  hint: '用方向鍵或下方的箭頭按鈕，帶小蜜蜂穿過迷宮，飛到紅色花朵那裡。一共三座迷宮，要在時間內走完！',
  start({ root, signal }) {
    const rounds = P.sizes.length
    root.innerHTML = `
      <div class="game-bar"><span>走完迷宮</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><progress data-id="time" max="100" value="100"></progress></div>
      <div class="pick-pad maze-pad" data-id="pad">
        <div data-id="maze" class="maze-box"></div>
        <div class="maze-keys" role="group" aria-label="方向">
          <button type="button" class="btn" data-dir="up" aria-label="上">▲</button>
          <button type="button" class="btn" data-dir="left" aria-label="左">◀</button>
          <button type="button" class="btn" data-dir="down" aria-label="下">▼</button>
          <button type="button" class="btn" data-dir="right" aria-label="右">▶</button>
        </div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      let round = 0
      let done = 0
      let elapsed = 0
      let x = 0
      let y = 0
      let maze = makeMaze(P.sizes[0])
      let frame = 0
      let lastTime = performance.now()

      const score = () => Math.floor((done / rounds) * 100)
      const place = () => {
        const bee = find('maze').querySelector<SVGElement>('[data-id="bee"]')
        // 用 CSS transform，才吃得到 transition 的滑動動畫
        if (bee) bee.style.transform = `translate(${x * U + U / 2}px, ${y * U + U / 2}px)`
      }
      const draw = () => {
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${done}/${rounds}`
        find<HTMLProgressElement>('time').value = Math.max(0, (1 - elapsed / P.timeMs) * 100)
      }
      const load = () => {
        maze = makeMaze(P.sizes[round])
        x = 0
        y = 0
        find('maze').innerHTML = mazeSvg(maze)
        place()
      }
      const finish = () => {
        cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: done >= rounds, score: score() })
      }
      const move = (dir: string) => {
        const n = maze.n
        if (dir === 'right' && x < n - 1 && !maze.right[y][x]) x++
        else if (dir === 'left' && x > 0 && !maze.right[y][x - 1]) x--
        else if (dir === 'down' && y < n - 1 && !maze.down[y][x]) y++
        else if (dir === 'up' && y > 0 && !maze.down[y - 1][x]) y--
        else return
        place()
        if (x === n - 1 && y === n - 1) {
          done++
          round++
          draw()
          if (round >= rounds) return finish()
          load()
        }
      }
      const tick = (now: number) => {
        elapsed += Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        draw()
        if (elapsed >= P.timeMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      root.querySelectorAll<HTMLButtonElement>('[data-dir]').forEach((b) => {
        b.addEventListener('pointerdown', (e) => e.button === 0 && move(b.dataset.dir!), options)
        b.addEventListener('click', (e) => e.detail === 0 && move(b.dataset.dir!), options)
      })
      const keys: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' }
      window.addEventListener('keydown', (e) => {
        const dir = keys[e.key]
        if (dir) {
          e.preventDefault()
          move(dir)
        }
      }, options)
      signal.addEventListener('abort', finish, options)
      load()
      draw()
      frame = requestAnimationFrame(tick)
    })
  },
}
