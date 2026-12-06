import { EGG_PARAMS as P } from '../data/minigames'
import type { MiniGameModule, MiniGameResult } from './types'

const art = (viewBox: string, body: string) =>
  `<svg viewBox="${viewBox}" aria-hidden="true"><g stroke="#5a3418" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

const EGG_ART = art(
  '0 0 64 64',
  `<path d="M32 6c13 0 23 21 23 33 0 13-10 20-23 20S9 52 9 39C9 27 19 6 32 6Z" fill="#fff"/>
  <g stroke="none"><circle cx="24" cy="36" r="3" fill="#5a3418"/><circle cx="40" cy="36" r="3" fill="#5a3418"/>
  <circle cx="18" cy="43" r="4" fill="#e87d5a" opacity=".6"/><circle cx="46" cy="43" r="4" fill="#e87d5a" opacity=".6"/></g>
  <path d="M27 43q5 5 10 0" fill="none" stroke-width="3"/>`,
)

const YOLK_ART = art(
  '0 0 40 40',
  `<circle cx="20" cy="20" r="16" fill="#f7c873"/>
  <path d="M10 17q2-7 9-8" fill="none" stroke="#fff"/>`,
)

const BOWL_ART = art(
  '0 0 100 60',
  `<path d="M6 10h88q-5 46-44 46T6 10z" fill="#bfe3a8"/>
  <path d="M4 10h92" stroke-width="9"/>
  <g stroke="none" fill="#5a3418"><circle cx="37" cy="29" r="4"/><circle cx="63" cy="29" r="4"/></g>
  <path d="M43 37q7 7 14 0" fill="none" stroke-width="3"/>`,
)

const between = (min: number, max: number) => min + Math.random() * (max - min)

export const eggDrop: MiniGameModule = {
  hint: '碗會左右移動，點畫面（或按空白鍵、Enter）打蛋的瞬間碗會停住，趁碗在蛋的正下方時出手。時間內接滿就成功！',
  start({ root, signal }) {
    root.innerHTML = `
      <div class="game-bar"><span>接到蛋黃</span><progress data-id="progress" max="100" value="0"></progress><b data-id="count"></b></div>
      <div class="game-bar"><span>剩餘時間</span><b data-id="time"></b></div>
      <div class="catch-pad egg-pad" data-id="pad" tabindex="0" autofocus role="button" aria-label="打蛋">
        <div class="egg" data-id="egg">${EGG_ART}</div>
        <div class="egg-yolk" data-id="yolk" hidden>${YOLK_ART}</div>
        <p class="egg-status" data-id="status" aria-live="polite">點一下開始</p>
        <div class="egg-bowl" data-id="bowl">${BOWL_ART}</div>
      </div>
    `
    const find = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`[data-id="${id}"]`)!
    const pad = find('pad')
    const egg = find('egg')
    const yolk = find('yolk')
    const bowl = find('bowl')
    bowl.style.width = `${P.bowlWidth}%`
    pad.focus()

    return new Promise<MiniGameResult>((resolve) => {
      const listeners = new AbortController()
      const options = { signal: listeners.signal }
      const minX = P.bowlWidth / 2
      const maxX = 100 - P.bowlWidth / 2
      let bowlX = minX
      let direction = 1
      let speed = between(P.minSpeedPerSec, P.maxSpeedPerSec)
      let eggX = 50
      let falling: number | null = null // 蛋黃已落下的時間，null 表示手上有蛋
      let caught = 0
      let elapsed = 0
      let frame: number | undefined
      let lastTime = 0

      const score = () => Math.min(100, Math.floor((caught / P.goalCount) * 100))

      const draw = () => {
        bowl.style.left = `${bowlX}%`
        egg.style.left = yolk.style.left = `${eggX}%`
        egg.style.top = `${P.dropY}%`
        egg.hidden = falling !== null
        yolk.hidden = falling === null
        if (falling !== null) {
          const t = Math.min(1, falling / P.fallMs)
          yolk.style.top = `${P.dropY + (P.catchY - P.dropY) * t * t}%`
        }
        find<HTMLProgressElement>('progress').value = score()
        find('count').textContent = `${caught}/${P.goalCount}`
        find('time').textContent = `${(Math.max(0, P.durationMs - elapsed) / 1000).toFixed(1)} 秒`
      }

      const finish = () => {
        if (frame !== undefined) cancelAnimationFrame(frame)
        listeners.abort()
        resolve({ success: caught >= P.goalCount, score: score() })
      }

      const land = () => {
        const hit = Math.abs(eggX - bowlX) <= (P.bowlWidth / 2) * P.catchRatio
        if (hit) caught++
        find('status').textContent = hit ? '接到了！' : '掉到桌上了…'
        falling = null
        eggX = between(P.eggMinX, P.eggMaxX)
        speed = between(P.minSpeedPerSec, P.maxSpeedPerSec)
      }

      const tick = (now: number) => {
        const dt = Math.min(P.maxFrameMs, Math.max(0, now - lastTime))
        lastTime = now
        elapsed += dt
        // 蛋黃落下期間碗停住，落地後才繼續移動
        if (falling !== null) {
          falling += dt
          if (falling >= P.fallMs) land()
        } else {
          bowlX += (direction * speed * dt) / 1000
          if (bowlX >= maxX || bowlX <= minX) {
            direction = bowlX >= maxX ? -1 : 1
            bowlX = Math.min(maxX, Math.max(minX, bowlX))
          }
        }
        draw()
        if (caught >= P.goalCount || elapsed >= P.durationMs) finish()
        else frame = requestAnimationFrame(tick)
      }

      // 第一次操作只開始計時，之後每次操作打一顆蛋
      const act = () => {
        if (frame === undefined) {
          find('status').textContent = '算準時機打蛋！'
          lastTime = performance.now()
          frame = requestAnimationFrame(tick)
        } else if (falling === null) {
          falling = 0
          find('status').textContent = ''
          draw()
        }
      }

      pad.addEventListener('pointerdown', (e) => e.button === 0 && act(), options)
      pad.addEventListener('contextmenu', (e) => e.preventDefault(), options)
      window.addEventListener(
        'keydown',
        (e) => {
          if (e.code !== 'Space' && e.key !== 'Enter') return
          if ((e.target as Element).closest('button')) return // 保留「離開」鈕的鍵盤操作
          e.preventDefault()
          if (!e.repeat) act()
        },
        options,
      )
      signal.addEventListener('abort', finish, options)
      draw()
    })
  },
}
