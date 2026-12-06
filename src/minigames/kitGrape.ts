// 葡萄園小遊戲：洗葡萄（拖曳擦拭）、踩葡萄（左右腳交替）
import { KIT_PARAMS as K } from '../data/minigames'
import { kit, place, sprite, svg } from './kit'

const DUST = svg('<path d="M8 26q-2-10 8-12q4-8 12-4q10-2 12 8q6 8-2 14q-2 8-12 6q-10 4-16-4q-6-4-2-8Z" fill="#a8845a"/><g stroke="none"><circle cx="19" cy="24" r="2.2" fill="#5a3418"/><circle cx="29" cy="24" r="2.2" fill="#5a3418"/></g><path d="M21 30q3 3 6 0" fill="none" stroke-width="2"/>')
const SPONGE = svg('<rect x="6" y="12" width="36" height="26" rx="9" fill="#ffe27a"/><g stroke="none" fill="#f0a95b"><circle cx="16" cy="20" r="2.5"/><circle cx="30" cy="28" r="2.5"/><circle cx="32" cy="18" r="2"/></g><g stroke="none"><circle cx="19" cy="26" r="2" fill="#5a3418"/><circle cx="29" cy="26" r="2" fill="#5a3418"/></g>')
const FOOT = svg('<path d="M10 30q0-18 14-18t14 18q2 10-6 12H16q-8-2-6-12Z" fill="#fbe3b0"/><g fill="#fbe3b0"><circle cx="14" cy="10" r="4"/><circle cx="24" cy="6" r="4"/><circle cx="34" cy="10" r="4"/></g>')

const cluster = (cx: number, cy: number, r: number) =>
  [[0, 0], [-1, 0.9], [1, 0.9], [-2, 1.8], [0, 1.8], [2, 1.8], [-1, 2.7], [1, 2.7], [0, 3.6]]
    .map(([dx, dy]) => `<circle cx="${cx + dx * r}" cy="${cy + dy * r * 0.95}" r="${r * 0.62}" fill="#8a5fd1" stroke="#5a3418" stroke-width="3"/><circle cx="${cx + dx * r - 4}" cy="${cy + dy * r * 0.95 - 4}" r="${r * 0.14}" fill="#c9b0f0" stroke="none"/>`)
    .join('')

// 洗葡萄：按住拖曳，在灰塵上來回擦
export const grapeWash = kit({
  hint: '葡萄上沾了灰塵！按住滑鼠或手指，在灰塵上來回擦一擦，把它擦乾淨。',
  label: '擦乾淨',
  goal: K.grapeWash.goal,
  timeMs: K.grapeWash.timeMs,
  build(k) {
    const G = K.grapeWash
    k.area.classList.add('grape-pad')
    k.area.insertAdjacentHTML('afterbegin', `<svg class="grape-bg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><path d="M50 4q4 14 0 22" fill="none" stroke="#5a3418" stroke-width="3"/><path d="M50 8q14-8 24 2q-12 8-24-2Z" fill="#8fcf7e" stroke="#5a3418" stroke-width="2.5"/>${cluster(50, 30, 12)}</svg>`)
    const sponge = sprite(k.area, SPONGE)
    sponge.style.width = '15%'
    sponge.style.display = 'none'
    sponge.style.zIndex = '3'
    const spots: { el: HTMLElement; x: number; y: number; left: number }[] = []
    const addSpot = () => {
      let x = 0
      let y = 0
      for (let tries = 0; tries < 12; tries++) {
        x = 22 + Math.random() * 56
        y = 24 + Math.random() * 56
        if (spots.every((s) => Math.hypot(s.x - x, s.y - y) > 22)) break
      }
      const el = sprite(k.area, DUST)
      el.style.width = '16%'
      place(el, x, y)
      spots.push({ el, x, y, left: G.scrubMs })
    }
    for (let i = 0; i < G.shown; i++) addSpot()
    let down = false
    let lastT = 0
    k.area.addEventListener('pointerdown', (e) => {
      down = true
      lastT = e.timeStamp
      k.area.setPointerCapture(e.pointerId)
      move(e)
    }, { signal: k.signal })
    const up = () => (down = false)
    k.area.addEventListener('pointerup', up, { signal: k.signal })
    k.area.addEventListener('pointercancel', up, { signal: k.signal })
    const move = (e: PointerEvent) => {
      const [px, py] = k.rel(e)
      sponge.style.display = ''
      place(sponge, px, py)
      sponge.classList.toggle('scrub', down)
      const dt = Math.min(60, e.timeStamp - lastT)
      lastT = e.timeStamp
      if (!down) return
      for (const s of [...spots]) {
        if (Math.hypot(s.x - px, s.y - py) > 12) continue
        s.left -= dt
        s.el.style.opacity = String(Math.max(0.15, s.left / G.scrubMs))
        if (s.left <= 0) {
          spots.splice(spots.indexOf(s), 1)
          s.el.classList.add('popped')
          k.after(250, () => s.el.remove())
          k.add()
          if (k.value + spots.length < G.goal) addSpot()
        }
      }
    }
    k.area.addEventListener('pointermove', move, { signal: k.signal })
  },
})

// 踩葡萄：左右腳交替踩，葡萄汁越踩越多
export const grapeStomp = kit({
  hint: '左腳、右腳輪流踩！點左右兩個腳（或按 ← →、A D），同一隻腳連踩不算，要交替喔。',
  label: '踩出果汁',
  goal: K.grapeStomp.goal,
  timeMs: K.grapeStomp.timeMs,
  build(k) {
    const G = K.grapeStomp
    k.area.classList.add('stomp-pad')
    k.area.innerHTML = `
      <div class="stomp-tub"><i class="stomp-juice" data-id="juice"></i><svg viewBox="0 0 100 40" aria-hidden="true">${cluster(30, 8, 6)}${cluster(70, 8, 6)}</svg></div>
      <div class="stomp-feet">
        <button type="button" class="stomp-foot" data-foot="0" aria-label="左腳">${FOOT}<span>左腳</span></button>
        <button type="button" class="stomp-foot" data-foot="1" aria-label="右腳">${FOOT}<span>右腳</span></button>
      </div>`
    const juice = k.area.querySelector<HTMLElement>('[data-id="juice"]')!
    const feet = [...k.area.querySelectorAll<HTMLElement>('.stomp-foot')]
    let last = -1
    const stomp = (foot: number) => {
      const el = feet[foot]
      el.classList.remove('down')
      void el.offsetWidth
      el.classList.add('down')
      if (foot === last) return k.status('換腳！要左右交替喔')
      last = foot
      k.add()
      k.status('')
      juice.style.height = `${Math.min(100, (k.value / G.goal) * 100)}%`
    }
    k.area.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-foot]')
      if (b) stomp(Number(b.dataset.foot))
    }, { signal: k.signal })
    window.addEventListener('keydown', (e) => {
      const left = e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A'
      const right = e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D'
      if (!left && !right) return
      e.preventDefault()
      stomp(left ? 0 : 1)
    }, { signal: k.signal })
  },
})
