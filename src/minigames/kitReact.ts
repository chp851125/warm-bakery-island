// 反應類小遊戲：顏色配對、餅乾跳跳、方向快打、戳氣球、雲端打鼓
import { KIT_PARAMS as K } from '../data/minigames'
import { kit, pick, place, sprite, svg } from './kit'

const COLORS = [
  { name: '紅', color: '#e0443a' },
  { name: '藍', color: '#3b7ddd' },
  { name: '綠', color: '#3fa34d' },
  { name: '黃', color: '#e5a800' },
] as const

// 可可糖衣配色：看字的「顏色」，不是字的意思
export const colorWord = kit({
  hint: '畫面上的字是用什麼顏色寫的？點下那個顏色的名字，別被字的意思騙了！',
  label: '答對',
  goal: K.colorWord.goal,
  timeMs: K.colorWord.timeMs,
  build(k) {
    k.area.innerHTML = `<div class="kit-word" data-id="word"></div>
      <div class="kit-choices">${COLORS.map((c, i) => `<button type="button" class="btn" data-i="${i}">${c.name}</button>`).join('')}</div>`
    const word = k.area.querySelector<HTMLElement>('[data-id="word"]')!
    let ink = 0
    const next = () => {
      const text = pick(COLORS)
      ink = COLORS.indexOf(Math.random() < 0.2 ? text : pick(COLORS.filter((c) => c !== text)))
      word.textContent = text.name
      word.style.color = COLORS[ink].color
    }
    k.area.addEventListener('click', (e) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]')
      if (!button) return
      if (Number(button.dataset.i) === ink) {
        k.add()
        k.status('答對了！')
      } else {
        k.set(k.value - 1)
        k.status('看字的顏色喔！')
      }
      next()
    }, { signal: k.signal })
    next()
  },
})

const COOKIE = svg('<circle cx="24" cy="24" r="19" fill="#f0a95b"/><g fill="#7a4a2b" stroke="none"><circle cx="14" cy="14" r="2.5"/><circle cx="34" cy="12" r="2.5"/><circle cx="36" cy="30" r="2.5"/></g><g stroke="none"><circle cx="18" cy="24" r="2.5" fill="#5a3418"/><circle cx="30" cy="24" r="2.5" fill="#5a3418"/></g><path d="M20 30q4 4 8 0" fill="none" stroke-width="2"/>')
const SPIKE = svg('<path d="M6 44L14 10l8 34ZM20 44l10-36l8 36Z" fill="#a8704a"/>')

// 餅乾跳跳：點一下跳過障礙
export const cookieRun = kit({
  hint: '餅乾小兵一直往前跑！點一下（或按空白鍵）跳起來，越過路上的障礙。撞到會扣分。',
  label: '跳過',
  goal: K.cookieRun.goal,
  timeMs: K.cookieRun.timeMs,
  build(k) {
    const G = K.cookieRun
    k.area.classList.add('run-pad')
    const cookie = sprite(k.area, COOKIE)
    cookie.style.width = '13%'
    let lift = 0
    let vy = 0
    const obstacles: { el: HTMLElement; x: number; hit: boolean }[] = []
    let wait = 600
    const jump = () => {
      if (lift === 0) vy = G.jumpSpeed
    }
    k.area.addEventListener('pointerdown', jump, { signal: k.signal })
    window.addEventListener('keydown', (e) => (e.code === 'Space' || e.key === 'ArrowUp') && (e.preventDefault(), jump()), { signal: k.signal })
    k.tick((dt) => {
      if (vy !== 0 || lift > 0) {
        lift = Math.max(0, lift + vy * dt)
        vy -= G.gravity * dt
        if (lift === 0) vy = 0
      }
      place(cookie, 18, 72 - lift)
      wait -= dt * 1000
      if (wait <= 0) {
        wait = G.spawnMinMs + Math.random() * (G.spawnMaxMs - G.spawnMinMs)
        const el = sprite(k.area, SPIKE)
        el.style.width = '9%'
        obstacles.push({ el, x: 108, hit: false })
      }
      for (const o of [...obstacles]) {
        o.x -= G.obstacleSpeed * dt
        place(o.el, o.x, 76)
        if (!o.hit && Math.abs(o.x - 18) < 9 && lift < 12) {
          o.hit = true
          o.el.style.opacity = '0.35'
          k.set(k.value - 1)
          k.status('撞到了！')
        } else if (!o.hit && o.x < 6 && o.el.dataset.done !== '1') {
          o.el.dataset.done = '1'
          k.add()
          k.status('跳得好！')
        }
        if (o.x < -12) {
          o.el.remove()
          obstacles.splice(obstacles.indexOf(o), 1)
        }
      }
    })
  },
})

const ARROWS = [
  { key: 'ArrowLeft', glyph: '←' },
  { key: 'ArrowUp', glyph: '↑' },
  { key: 'ArrowRight', glyph: '→' },
  { key: 'ArrowDown', glyph: '↓' },
] as const

// 方向快打：照著畫面的箭頭順序按
export const arrowDash = kit({
  hint: '照著左邊最前面的箭頭，按對應的方向（方向鍵或下方按鈕）。按錯會扣分，越快越好！',
  label: '打對',
  goal: K.arrowDash.goal,
  timeMs: K.arrowDash.timeMs,
  build(k) {
    k.area.innerHTML = `<div class="kit-queue" data-id="queue"></div>
      <div class="kit-choices kit-dpad">${ARROWS.map((a, i) => `<button type="button" class="btn" data-i="${i}" aria-label="${a.glyph}">${a.glyph}</button>`).join('')}</div>`
    const queue = k.area.querySelector<HTMLElement>('[data-id="queue"]')!
    const line = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4))
    const draw = () => (queue.innerHTML = line.map((a, i) => `<span class="${i === 0 ? 'is-now' : ''}">${ARROWS[a].glyph}</span>`).join(''))
    const press = (i: number) => {
      if (i === line[0]) {
        line.shift()
        line.push(Math.floor(Math.random() * 4))
        k.add()
        k.status('')
      } else {
        k.set(k.value - 1)
        k.status('按錯了！')
      }
      draw()
    }
    k.area.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-i]')
      if (b) press(Number(b.dataset.i))
    }, { signal: k.signal })
    window.addEventListener('keydown', (e) => {
      const i = ARROWS.findIndex((a) => a.key === e.key)
      if (i >= 0) {
        e.preventDefault()
        press(i)
      }
    }, { signal: k.signal })
    draw()
  },
})

const BALLOON_COLORS = [
  { name: '紅色', color: '#e8506a' },
  { name: '藍色', color: '#5aa3d9' },
  { name: '黃色', color: '#f7c873' },
  { name: '綠色', color: '#7fc76a' },
] as const
const balloon = (color: string) => svg(`<path d="M24 4c11 0 17 8 17 17 0 10-9 18-17 21C16 39 7 31 7 21 7 12 13 4 24 4Z" fill="${color}"/><path d="M24 42l-3 5h6Z" fill="${color}"/><path d="M16 14q3-5 8-5" fill="none" stroke="#fff" stroke-width="2.5"/>`)

// 戳氣球：只戳指定顏色
export const balloonPop = kit({
  hint: '氣球一直往上飄！看上方「要戳」旁邊的顏色，只點那個顏色的氣球（有光圈的就是目標），戳錯會扣分。目標顏色會一直換。',
  label: '戳破',
  goal: K.balloonPop.goal,
  timeMs: K.balloonPop.timeMs,
  build(k) {
    const G = K.balloonPop
    k.area.classList.add('balloon-pad')
    let target = 0
    let pops = 0
    let wait = 0
    const balloons: { el: HTMLElement; x: number; y: number; c: number }[] = []
    k.area.insertAdjacentHTML('beforeend', '<div class="balloon-target" data-id="target" aria-hidden="true"></div>')
    const badge = k.area.querySelector<HTMLElement>('[data-id="target"]')!
    // 目標指示：頂端大大的色塊＋文字，目標色的氣球加上光圈
    const say = () => {
      const c = BALLOON_COLORS[target]
      badge.innerHTML = `<span>要戳</span><i style="background:${c.color}"></i><b>${c.name}</b>`
      badge.classList.remove('flash')
      void badge.offsetWidth
      badge.classList.add('flash')
      balloons.forEach((b) => b.el.classList.toggle('is-target', b.c === target))
      k.status(`現在要戳：${c.name}氣球`)
    }
    k.area.addEventListener('pointerdown', (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('.kit-sprite')
      const b = balloons.find((x) => x.el === el)
      if (!b) return
      balloons.splice(balloons.indexOf(b), 1)
      b.el.classList.add('popped') // 破掉的動畫播完再移除
      k.after(220, () => b.el.remove())
      if (b.c === target) {
        k.add()
        if (++pops % G.switchEvery === 0) target = (target + 1 + Math.floor(Math.random() * 3)) % 4
        say()
      } else {
        k.set(k.value - 1)
        k.status('戳錯顏色了！')
      }
    }, { signal: k.signal })
    k.tick((dt) => {
      wait -= dt * 1000
      if (wait <= 0) {
        wait = G.spawnMs
        const c = Math.random() < 0.4 ? target : Math.floor(Math.random() * 4)
        const el = sprite(k.area, balloon(BALLOON_COLORS[c].color), 'hit')
        el.style.width = '14%'
        el.classList.toggle('is-target', c === target)
        balloons.push({ el, x: 10 + Math.random() * 80, y: 112, c })
      }
      for (const b of [...balloons]) {
        b.y -= (125 / G.riseSec) * dt
        place(b.el, b.x, b.y)
        if (b.y < -14) {
          b.el.remove()
          balloons.splice(balloons.indexOf(b), 1)
        }
      }
    })
    say()
  },
})

// 雲端打鼓：音符落到鼓面時點對應的軌道
export const drumLane = kit({
  hint: '音符會從上面掉下來，落到底部的鼓面時，點那一軌（或按 D、F、J、K）。漏掉的音符不扣分。',
  label: '敲中',
  goal: K.drumLane.goal,
  timeMs: K.drumLane.timeMs,
  build(k) {
    const G = K.drumLane
    k.area.classList.add('drum-pad')
    k.area.insertAdjacentHTML('beforeend', `<i class="drum-zone" style="top:${G.zone[0]}%;height:${G.zone[1] - G.zone[0]}%"></i>`)
    const notes: { el: HTMLElement; lane: number; y: number }[] = []
    let spawned = 0
    let wait = 400
    const hit = (lane: number) => {
      const n = notes.filter((x) => x.lane === lane && x.y >= G.zone[0] && x.y <= G.zone[1]).sort((a, b) => b.y - a.y)[0]
      if (!n) return k.status('空拍')
      n.el.remove()
      notes.splice(notes.indexOf(n), 1)
      k.add()
      k.status('咚！')
    }
    k.area.addEventListener('pointerdown', (e) => hit(Math.min(3, Math.max(0, Math.floor(k.rel(e)[0] / 25)))), { signal: k.signal })
    window.addEventListener('keydown', (e) => {
      const lane = ['d', 'f', 'j', 'k'].indexOf(e.key.toLowerCase())
      if (lane >= 0) hit(lane)
    }, { signal: k.signal })
    k.tick((dt) => {
      wait -= dt * 1000
      if (wait <= 0 && spawned < G.notes) {
        wait = G.spawnMs * (0.7 + Math.random() * 0.7)
        spawned++
        const lane = Math.floor(Math.random() * 4)
        const el = sprite(k.area, svg('<circle cx="24" cy="24" r="18" fill="#f6a5c0"/><circle cx="24" cy="24" r="8" fill="#fff3dc"/>'))
        el.style.width = '16%'
        notes.push({ el, lane, y: -6 })
      }
      for (const n of [...notes]) {
        n.y += (106 / G.fallSec) * dt
        place(n.el, n.lane * 25 + 12.5, n.y)
        if (n.y > 108) {
          n.el.remove()
          notes.splice(notes.indexOf(n), 1)
        }
      }
      if (spawned >= G.notes && notes.length === 0) k.finish()
    })
  },
})
