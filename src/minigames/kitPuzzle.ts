// 益智類小遊戲：蛋糕拉霸、搬麥桿堆、果醬罐消消樂、糖塊滑滑樂、櫻桃影子配對
import { KIT_PARAMS as K } from '../data/minigames'
import { kit, pick, shuffle, svg } from './kit'

const SYMBOLS = [
  { glyph: '●', color: '#e8506a' },
  { glyph: '■', color: '#5aa3d9' },
  { glyph: '▲', color: '#7fc76a' },
] as const

// 蛋糕拉霸：三個轉輪依序按停，三個圖案一樣就中獎
export const cakeSlot = kit({
  hint: '三個轉輪一直轉。按「停！」依序停下轉輪，三個圖案都一樣就中獎！看準時機再按。',
  label: '中獎',
  goal: K.cakeSlot.goal,
  timeMs: K.cakeSlot.timeMs,
  build(k) {
    const G = K.cakeSlot
    k.area.innerHTML = `<div class="slot-reels">${[0, 1, 2].map((i) => `<span class="slot-reel" data-reel="${i}"></span>`).join('')}</div>
      <button type="button" class="btn slot-stop" data-id="stop">停！</button>`
    const reels = [...k.area.querySelectorAll<HTMLElement>('.slot-reel')]
    const index = [0, 1, 2]
    const acc = [0, 0, 0]
    let stopped = 0
    let round = 0
    let busy = false
    const paint = (i: number) => {
      const s = SYMBOLS[index[i]]
      reels[i].textContent = s.glyph
      reels[i].style.color = s.color
    }
    const stop = () => {
      if (busy) return
      stopped++
      reels[stopped - 1].classList.add('is-stopped')
      if (stopped < 3) return
      busy = true
      const win = index[0] === index[1] && index[1] === index[2]
      if (win) k.add()
      k.status(win ? '中獎了！' : '差一點！')
      round++
      k.after(900, () => {
        if (round >= G.rounds) return k.finish()
        stopped = 0
        busy = false
        reels.forEach((r) => r.classList.remove('is-stopped'))
        k.status(`第 ${round + 1}／${G.rounds} 回合`)
      })
    }
    k.area.querySelector('[data-id="stop"]')!.addEventListener('click', stop, { signal: k.signal })
    window.addEventListener('keydown', (e) => e.code === 'Space' && (e.preventDefault(), stop()), { signal: k.signal })
    k.tick((dt) => {
      for (let i = stopped; i < 3 && !busy; i++) {
        acc[i] += dt * 1000
        const step = G.stepMs * (1 - i * 0.12)
        if (acc[i] >= step) {
          acc[i] = 0
          index[i] = (index[i] + 1) % SYMBOLS.length
          paint(i)
        }
      }
    })
    index.forEach((_, i) => paint(i))
    k.status(`第 1／${G.rounds} 回合`)
  },
})

// 搬麥桿堆（河內塔）：大的不能壓在小的上面，全部搬到右邊
export const hayHanoi = kit({
  hint: '先點起點的柱子、再點終點的柱子來搬麥桿。大麥桿不能壓在小麥桿上面，把三個都搬到最右邊！',
  label: '搬好',
  goal: K.hayHanoi.disks,
  timeMs: K.hayHanoi.timeMs,
  build(k) {
    const pegs: number[][] = [[3, 2, 1], [], []]
    let from = -1
    let moved: { disk: number; shift: number } | null = null // 剛搬的環與水平位移（柱子數）
    const draw = () => {
      k.area.innerHTML = `<div class="hanoi">${pegs.map((p, i) => `<button type="button" class="hanoi-peg${from === i ? ' is-picked' : ''}" data-peg="${i}" aria-label="第 ${i + 1} 根柱子">
        ${p.map((d) => {
          const w = 30 + d * 22
          const hop = moved?.disk === d ? ` class="hop" style="--dx:${((moved.shift * 100) / (w / 100)).toFixed(0)}%;width:${w}%"` : ` style="width:${w}%"`
          return `<i${hop}></i>`
        }).reverse().join('')}</button>`).join('')}</div>`
      moved = null
    }
    k.area.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-peg]')
      if (!b) return
      const i = Number(b.dataset.peg)
      if (from < 0) from = pegs[i].length ? i : -1
      else if (from === i) from = -1
      else {
        const disk = pegs[from][pegs[from].length - 1]
        const top = pegs[i][pegs[i].length - 1]
        if (!top || disk < top) {
          pegs[i].push(pegs[from].pop()!)
          moved = { disk, shift: from - i }
          k.set(pegs[2].length)
          k.status('')
        } else k.status('大的不能壓在小的上面！')
        from = -1
      }
      draw()
    }, { signal: k.signal })
    draw()
  },
})

const JAM = ['#e8506a', '#6b5bd2', '#f7c873'] as const

// 果醬罐消消樂：點相連的同色果醬罐消除
export const jarMatch = kit({
  hint: '點一下相連（上下左右）的同色果醬罐，兩個以上就會消除，上面的會掉下來。消越多越好！',
  label: '消除',
  goal: K.jarMatch.goal,
  timeMs: K.jarMatch.timeMs,
  build(k) {
    const N = K.jarMatch.size
    const grid = Array.from({ length: N * N }, () => Math.floor(Math.random() * JAM.length))
    const draw = () => {
      k.area.innerHTML = `<div class="pick-grid jar-grid" style="--columns:${N}">${grid.map((c, i) => `<button type="button" class="pick-cell jar" data-i="${i}" aria-label="果醬罐">${svg(`<rect x="8" y="12" width="32" height="32" rx="9" fill="${JAM[c]}"/><rect x="11" y="4" width="26" height="10" rx="4" fill="#fff3dc"/><circle cx="19" cy="28" r="2.5" fill="#5a3418" stroke="none"/><circle cx="29" cy="28" r="2.5" fill="#5a3418" stroke="none"/>`)}</button>`).join('')}</div>`
    }
    k.area.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-i]')
      if (!b) return
      const start = Number(b.dataset.i)
      const color = grid[start]
      const seen = new Set([start])
      const stack = [start]
      while (stack.length) {
        const i = stack.pop()!
        const x = i % N
        const near = [x > 0 ? i - 1 : -1, x < N - 1 ? i + 1 : -1, i - N, i + N]
        for (const j of near) if (j >= 0 && j < N * N && !seen.has(j) && grid[j] === color) (seen.add(j), stack.push(j))
      }
      if (seen.size < 2) return k.status('要點相連的兩個以上喔')
      for (let x = 0; x < N; x++) {
        const column = Array.from({ length: N }, (_, y) => y * N + x)
        const keep = column.filter((i) => !seen.has(i)).map((i) => grid[i])
        const fresh = Array.from({ length: N - keep.length }, () => Math.floor(Math.random() * JAM.length))
        ;[...fresh, ...keep].forEach((c, y) => (grid[y * N + x] = c))
      }
      draw()
      k.status(`消除 ${seen.size} 罐！`)
      k.add(seen.size)
    }, { signal: k.signal })
    draw()
  },
})

// 糖塊滑滑樂：3×3 數字滑塊，排成 1～8
export const sugarSlide = kit({
  hint: '點空格旁邊的糖塊，讓它滑進空格。把 1～8 照順序排好，空格留在右下角！',
  label: '歸位',
  goal: 8,
  timeMs: K.sugarSlide.timeMs,
  build(k) {
    const N = K.sugarSlide.size
    const tiles = Array.from({ length: N * N }, (_, i) => (i + 1) % (N * N)) // 0 為空格
    let blank = N * N - 1
    let prev = -1
    const neighbors = (b: number) => [b % N > 0 ? b - 1 : -1, b % N < N - 1 ? b + 1 : -1, b - N, b + N].filter((j) => j >= 0 && j < N * N)
    for (let n = 0; n < K.sugarSlide.scramble; n++) {
      const options = neighbors(blank).filter((j) => j !== prev)
      const j = pick(options)
      ;[tiles[blank], tiles[j]] = [tiles[j], tiles[blank]]
      prev = blank
      blank = j
    }
    let slid: { to: number; dx: number; dy: number } | null = null // 剛滑動的糖塊，從原位置滑進空格
    const inPlace = () => tiles.filter((t, i) => t !== 0 && t === i + 1).length
    const draw = () => {
      k.area.innerHTML = `<div class="pick-grid slide-grid" style="--columns:${N}">${tiles.map((t, i) => t ? `<button type="button" class="pick-cell slide-tile${t === i + 1 ? ' is-ok' : ''}${slid?.to === i ? ' slid' : ''}" data-i="${i}"${slid?.to === i ? ` style="--dx:${slid.dx};--dy:${slid.dy}"` : ''}>${t}</button>` : '<span class="slide-blank"></span>').join('')}</div>`
    }
    k.area.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-i]')
      if (!b) return
      const i = Number(b.dataset.i)
      if (!neighbors(blank).includes(i)) return
      ;[tiles[blank], tiles[i]] = [tiles[i], tiles[blank]]
      slid = { to: blank, dx: (i % N) - (blank % N), dy: Math.floor(i / N) - Math.floor(blank / N) }
      blank = i
      draw()
      slid = null
      k.set(inPlace())
    }, { signal: k.signal })
    draw()
    k.set(inPlace())
  },
})

const SHAPES: readonly { name: string; d: string }[] = [
  { name: '愛心', d: 'M24 42C6 30 6 12 16 11q6 0 8 6q2-6 8-6c10 1 10 19-8 31Z' },
  { name: '月亮', d: 'M30 6a18 18 0 1 0 12 28a14 14 0 0 1-12-28Z' },
  { name: '水滴', d: 'M24 5C14 20 10 26 10 32a14 14 0 0 0 28 0c0-6-4-12-14-27Z' },
  { name: '葉子', d: 'M8 40C8 18 22 8 42 6C42 28 32 42 8 40Z' },
  { name: '星星', d: 'M24 4l5.5 14L44 19L33 29l3.5 14L24 35L11.5 43L15 29L4 19l14.5-1Z' },
  { name: '小魚', d: 'M4 24q12-16 26-2l12-10v24L30 26Q16 40 4 24Z' },
  { name: '雲朵', d: 'M12 38a9 9 0 0 1 0-18q2-10 13-9t12 10a8 8 0 0 1-1 17Z' },
]
const OPTION_COLORS = ['#e8506a', '#5aa3d9', '#f7c873', '#7fc76a'] as const

// 櫻桃影子配對：影子被轉了方向，找出是哪一個形狀
export const cherryShadow = kit({
  hint: '上面的黑影子被轉了方向。找出下面哪一個形狀是它的本尊，點下去！',
  label: '配對',
  goal: K.cherryShadow.goal,
  timeMs: K.cherryShadow.timeMs,
  build(k) {
    let answer = 0
    let choices: typeof SHAPES[number][] = []
    const next = () => {
      choices = shuffle(SHAPES).slice(0, 4)
      answer = Math.floor(Math.random() * 4)
      const angle = 40 + Math.floor(Math.random() * 280)
      k.area.innerHTML = `<div class="shadow-box" style="transform:rotate(${angle}deg)">${svg(`<path d="${choices[answer].d}" fill="#5a3418" stroke="#5a3418"/>`)}</div>
        <div class="pick-grid" style="--columns:4">${choices.map((c, i) => `<button type="button" class="pick-cell" data-i="${i}" aria-label="${c.name}">${svg(`<path d="${c.d}" fill="${OPTION_COLORS[i]}"/>`)}</button>`).join('')}</div>`
    }
    k.area.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-i]')
      if (!b) return
      if (Number(b.dataset.i) === answer) {
        k.add()
        k.status('沒錯！')
      } else k.status(`不對喔，那是${choices[answer].name}`)
      next()
    }, { signal: k.signal })
    next()
  },
})
