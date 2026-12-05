import { NPC_PARAMS, NPCS, type Npc } from '../data/npcs'
import { NPC_ART } from './npcArt'

// 島上走動的角色：位置與走路交給 CSS 動畫，這裡只負責說話
function walker(n: Npc): string {
  const style = `--x1:${n.from[0]}%;--y1:${n.from[1]}%;--x2:${n.to[0]}%;--y2:${n.to[1]}%;--walk:${n.walkMs}ms`
  const side = n.from[0] < 50 ? 'left' : 'right' // 氣泡往島內側展開
  return `<div class="npc npc-${side}" data-walker="${n.id}" style="${style}">
    <button type="button" class="npc-body" aria-label="和${n.name}說話">${NPC_ART[n.id]}</button>
    <p class="bubble" role="status"></p>
  </div>`
}

export const islandNpcs = (list: readonly Npc[]): string => list.map(walker).join('')

export function bindIslandNpcs(root: Element, list: readonly Npc[]): void {
  for (const npc of list) {
    const el = root.querySelector<HTMLElement>(`[data-walker="${npc.id}"]`)!
    const bubble = el.querySelector('.bubble')!
    let next = 0
    let timer: number | undefined
    el.querySelector('button')!.addEventListener('click', () => {
      clearTimeout(timer)
      bubble.innerHTML = `<b>${npc.name}</b>${npc.lines[next++ % npc.lines.length]}`
      el.classList.add('is-talking')
      timer = window.setTimeout(() => {
        bubble.textContent = ''
        el.classList.remove('is-talking')
      }, NPC_PARAMS.bubbleMs)
    })
  }
}

// 小舖客人：每次開店隨機一位，點擊換話，成交後道謝
export function createCustomer() {
  const all = Object.values(NPCS)
  const npc = all[Math.floor(Math.random() * all.length)]
  const lines = [npc.greet, ...npc.lines]
  let index = 0
  let line = npc.greet
  const html = () => `<div class="customer">
    <button type="button" class="npc-body" data-customer aria-label="和客人${npc.name}說話">${NPC_ART[npc.id]}</button>
    <p class="bubble"><b>${npc.name}</b><span data-line aria-live="polite">${line}</span></p>
  </div>`
  const say = (root: Element, text: string) => {
    line = text
    root.querySelector('[data-line]')!.textContent = text
  }
  return {
    html,
    talk: (root: Element) => say(root, lines[++index % lines.length]),
    thank: (root: Element) => say(root, npc.thanks),
  }
}
