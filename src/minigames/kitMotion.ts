// 動作類小遊戲：描糖霜線、蜜桃蹺蹺板、雲朵跳跳、糖果夾夾樂
import { KIT_PARAMS as K } from '../data/minigames'
import { kit, place, sprite, svg } from './kit'

const TRACE_PATH = 'M16 110C56 30 96 30 126 85S196 140 236 70S270 40 284 56'
const TRACE_POINTS = 140

// 描糖霜線：按住從起點沿著線描到終點，離線太遠就停住
export const icingTrace = kit({
  hint: '按住起點的圓點，沿著淺色的線慢慢描到終點。偏離線太遠就會停住，回到線上再繼續！',
  label: '描完',
  goal: 100,
  unit: '%',
  timeMs: K.icingTrace.timeMs,
  build(k) {
    k.area.innerHTML = `<svg class="trace-svg" viewBox="0 0 300 160" preserveAspectRatio="none" aria-hidden="true">
      <path d="${TRACE_PATH}" fill="none" stroke="#f7dca0" stroke-width="22" stroke-linecap="round"/>
      <path data-id="guide" d="${TRACE_PATH}" fill="none" stroke="#fff3dc" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
      <path data-id="done" d="${TRACE_PATH}" fill="none" stroke="#e87d5a" stroke-width="12" stroke-linecap="round"/>
      <circle data-id="head" cx="16" cy="110" r="9" fill="#fff" stroke="#5a3418" stroke-width="3"/></svg>`
    const guide = k.area.querySelector<SVGPathElement>('[data-id="guide"]')!
    const done = k.area.querySelector<SVGPathElement>('[data-id="done"]')!
    const head = k.area.querySelector<SVGCircleElement>('[data-id="head"]')!
    const svgEl = k.area.querySelector<SVGSVGElement>('svg')!
    const length = guide.getTotalLength()
    const points = Array.from({ length: TRACE_POINTS }, (_, i) => guide.getPointAtLength((i / (TRACE_POINTS - 1)) * length))
    done.style.strokeDasharray = `0 ${length}`
    let index = 0
    let down = false
    const move = (e: PointerEvent) => {
      if (!down) return
      const r = svgEl.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * 300
      const y = ((e.clientY - r.top) / r.height) * 160
      for (let j = Math.min(TRACE_POINTS - 1, index + 14); j >= index; j--) {
        if (Math.hypot(points[j].x - x, points[j].y - y) <= K.icingTrace.tolerance) {
          index = j
          done.style.strokeDasharray = `${(j / (TRACE_POINTS - 1)) * length} ${length}`
          head.setAttribute('cx', String(points[j].x))
          head.setAttribute('cy', String(points[j].y))
          k.set((j / (TRACE_POINTS - 1)) * 100)
          k.status('')
          return
        }
      }
      k.status('回到白色圓點，沿著線繼續描')
    }
    k.area.addEventListener('pointerdown', (e) => {
      down = true
      k.area.setPointerCapture(e.pointerId)
      move(e)
    }, { signal: k.signal })
    k.area.addEventListener('pointermove', move, { signal: k.signal })
    const up = () => (down = false)
    k.area.addEventListener('pointerup', up, { signal: k.signal })
    k.area.addEventListener('pointercancel', up, { signal: k.signal })
  },
})

// 蜜桃蹺蹺板：按住左半邊／右半邊傾斜，別讓蜜桃滾下去
export const peachSeesaw = kit({
  hint: '蜜桃在蹺蹺板上滾來滾去！按住畫面左半邊或右半邊（或方向鍵）傾斜板子，撐越久越好。',
  label: '撐住',
  goal: K.peachSeesaw.goal,
  unit: ' 秒',
  timeMs: K.peachSeesaw.timeMs,
  build(k) {
    const G = K.peachSeesaw
    k.area.classList.add('seesaw-pad')
    k.area.innerHTML = '<i class="seesaw-plank" data-id="plank"></i><i class="seesaw-base"></i>'
    const plank = k.area.querySelector<HTMLElement>('[data-id="plank"]')!
    const ball = sprite(k.area, svg('<path d="M24 11c-10-6-20 3-18 17c2 11 10 17 18 17s16-6 18-17c2-14-8-23-18-17Z" fill="#f9b4a0"/><g stroke="none"><circle cx="17" cy="27" r="2.5" fill="#5a3418"/><circle cx="31" cy="27" r="2.5" fill="#5a3418"/></g><path d="M20 33q4 4 8 0" fill="none" stroke-width="2"/>'))
    ball.style.width = '12%'
    let want = 0
    let tilt = 0
    let x = 0
    let vx = (Math.random() < 0.5 ? -1 : 1) * 12
    let kick = 0
    const hold = new Set<string>()
    const input = () => (hold.has('l') && !hold.has('r') ? -1 : hold.has('r') && !hold.has('l') ? 1 : 0)
    k.area.addEventListener('pointerdown', (e) => {
      hold.clear()
      hold.add(k.rel(e)[0] < 50 ? 'l' : 'r')
      k.area.setPointerCapture(e.pointerId)
    }, { signal: k.signal })
    const release = () => hold.clear()
    k.area.addEventListener('pointerup', release, { signal: k.signal })
    k.area.addEventListener('pointercancel', release, { signal: k.signal })
    window.addEventListener('keydown', (e) => (e.key === 'ArrowLeft' && hold.add('l')) || (e.key === 'ArrowRight' && hold.add('r')), { signal: k.signal })
    window.addEventListener('keyup', (e) => (e.key === 'ArrowLeft' && hold.delete('l')) || (e.key === 'ArrowRight' && hold.delete('r')), { signal: k.signal })
    k.tick((dt, elapsed) => {
      want = input()
      tilt += Math.sign(want - tilt) * Math.min(Math.abs(want - tilt), 4 * dt)
      kick -= dt * 1000
      if (kick <= 0) {
        kick = G.noiseMs
        vx += (Math.random() < 0.5 ? -1 : 1) * G.noise * (1 + elapsed / 20000)
      }
      vx += tilt * G.power * dt
      vx *= 1 - 0.8 * dt
      x += vx * dt
      const rad = (tilt * 14 * Math.PI) / 180
      plank.style.transform = `translate(-50%,-50%) rotate(${tilt * 14}deg)`
      place(ball, 50 + x * Math.cos(rad), 58 + x * Math.sin(rad) - 9)
      if (Math.abs(x) > 42) {
        k.status('掉下去了！')
        return k.finish()
      }
      k.set(elapsed / 1000)
    })
  },
})

const CLOUD = svg('<path d="M10 36a8 8 0 0 1 0-16q2-9 12-8t11 9a7 7 0 0 1 0 15Z" fill="#fff"/>', '0 0 44 44')
const MARSH = svg('<rect x="8" y="10" width="32" height="30" rx="12" fill="#fff"/><g stroke="none"><circle cx="18" cy="24" r="2.5" fill="#5a3418"/><circle cx="30" cy="24" r="2.5" fill="#5a3418"/><circle cx="13" cy="30" r="3" fill="#e87d5a" opacity=".6"/><circle cx="35" cy="30" r="3" fill="#e87d5a" opacity=".6"/></g><path d="M21 30q3 3 6 0" fill="none" stroke-width="2"/>')

// 雲朵跳跳：棉花糖往上跳，要等上一層的雲飄到身旁
export const cloudHop = kit({
  hint: '棉花糖要一層一層往上跳！等上面那朵雲飄到旁邊時點一下（或按空白鍵）跳上去，跳空會掉回下一層。',
  label: '層數',
  goal: K.cloudHop.goal,
  timeMs: K.cloudHop.timeMs,
  build(k) {
    const G = K.cloudHop
    const rows = G.goal + 1
    const speeds = [0, 1.1, 1.5, 1.9, 2.3, 2.7]
    const phases = [0, 0.5, 2.2, 4, 1.3, 3.1]
    const y = (r: number) => 86 - r * 15
    const clouds = Array.from({ length: rows }, (_, r) => {
      const el = sprite(k.area, CLOUD)
      el.style.width = r === 0 ? '34%' : '26%'
      return el
    })
    const cx = (r: number, t: number) => (r === 0 ? 50 : 50 + 36 * Math.sin((t / 1000) * speeds[r] * 0.6 + phases[r]))
    const me = sprite(k.area, MARSH)
    me.style.width = '10%'
    let row = 0
    let time = 0
    const hop = () => {
      if (row >= G.goal) return
      if (Math.abs(cx(row + 1, time) - cx(row, time)) <= G.reach) {
        row++
        k.status('跳上去了！')
      } else {
        row = Math.max(0, row - 1)
        k.status('跳空掉下去了！')
      }
      k.set(row)
    }
    k.area.addEventListener('pointerdown', hop, { signal: k.signal })
    window.addEventListener('keydown', (e) => e.code === 'Space' && (e.preventDefault(), hop()), { signal: k.signal })
    // 角色用緩動追著目標雲朵，跳上去、掉下來都有滑動動畫，不瞬移
    let mx = cx(0, 0)
    let my = y(0) - 10
    k.tick((dt, elapsed) => {
      time = elapsed
      clouds.forEach((el, r) => place(el, cx(r, elapsed), y(r)))
      const ease = Math.min(1, dt * 11)
      mx += (cx(row, elapsed) - mx) * ease
      my += (y(row) - 10 - my) * ease
      place(me, mx, my)
    })
  },
})

const CANDY = svg('<path d="M4 16l8 8l-8 8ZM44 16l-8 8l8 8Z" fill="#f6a5c0"/><rect x="10" y="12" width="28" height="24" rx="11" fill="#f9b4a0"/><g stroke="none"><circle cx="19" cy="24" r="2.2" fill="#5a3418"/><circle cx="29" cy="24" r="2.2" fill="#5a3418"/></g><path d="M21 29q3 3 6 0" fill="none" stroke-width="2"/>')

// 糖果夾夾樂：夾子左右移動，抓準時機放下去夾移動中的糖果
export const sugarClaw = kit({
  hint: '糖果在輸送帶上慢慢移動，夾子在上面左右來回。點一下（或按空白鍵）放下夾子，夾住糖果！',
  label: '夾到',
  goal: K.sugarClaw.goal,
  timeMs: K.sugarClaw.timeMs,
  build(k) {
    const G = K.sugarClaw
    k.area.classList.add('claw-pad')
    const claw = sprite(k.area, svg('<path d="M24 4v12M10 16h28M12 16q-4 14 6 20M36 16q4 14-6 20" fill="none" stroke-width="4"/>'))
    claw.style.width = '12%'
    const candies = [8, 30, 52, 74].map((x) => ({ x, el: sprite(k.area, CANDY) }))
    candies.forEach((c) => (c.el.style.width = '13%'))
    let cx = 10
    let dir = 1
    let state: 'move' | 'down' | 'up' = 'move'
    let drop = 0
    let grabbed: (typeof candies)[number] | null = null
    const go = () => {
      if (state === 'move') state = 'down'
    }
    k.area.addEventListener('pointerdown', go, { signal: k.signal })
    window.addEventListener('keydown', (e) => e.code === 'Space' && (e.preventDefault(), go()), { signal: k.signal })
    k.tick((dt) => {
      for (const c of candies) {
        c.x += 9 * dt
        if (c.x > 106) c.x = -8
        place(c.el, c.x, 82)
      }
      if (state === 'move') {
        cx += dir * 42 * dt
        if (cx > 92 || cx < 8) dir = -dir
      } else {
        drop += ((state === 'down' ? 1 : -1) * dt * 1000) / G.dropMs
        if (state === 'down' && drop >= 1) {
          drop = 1
          grabbed = candies.find((c) => Math.abs(c.x - cx) <= G.tolerance) ?? null
          k.status(grabbed ? '夾到了！' : '夾空了…')
          state = 'up'
        } else if (state === 'up' && drop <= 0) {
          drop = 0
          state = 'move'
          if (grabbed) {
            grabbed.x = -8
            grabbed = null
            k.add()
          }
        }
      }
      place(claw, cx, 12 + drop * 52)
      if (grabbed) {
        grabbed.x = cx
        place(grabbed.el, cx, 12 + drop * 52 + 12)
      }
    })
  },
})
