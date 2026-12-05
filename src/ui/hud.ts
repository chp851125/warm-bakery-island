import { getState, subscribe, type GameState } from '../core/state'
import { LEVEL_EXP, MAX_LEVEL } from '../data/levels'

const COIN_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f7c873" stroke="#5a3418" stroke-width="2.5"/><circle cx="12" cy="12" r="5" fill="none" stroke="#7a4a2b" stroke-width="2"/></svg>`

const GEM_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l5 6-10 11L2 10z" fill="#f6a5c0" stroke="#5a3418" stroke-width="2.5" stroke-linejoin="round"/><path d="M7 10l5-4 5 4" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`

// 目前等級內的經驗進度
function expProgress(s: GameState): { ratio: number; text: string } {
  if (s.level >= MAX_LEVEL) return { ratio: 1, text: '已滿級' }
  const floor = LEVEL_EXP[s.level - 1]
  const need = LEVEL_EXP[s.level] - floor
  const have = Math.min(need, Math.max(0, s.exp - floor))
  return { ratio: have / need, text: `${have} / ${need}` }
}

export function createHud(): HTMLElement {
  const hud = document.createElement('header')
  hud.className = 'hud'
  hud.innerHTML = `
    <div class="chip">${COIN_ICON}<span class="sr-only">金幣</span><b data-id="coins"></b></div>
    <div class="chip">${GEM_ICON}<span class="sr-only">粉鑽</span><b data-id="gems"></b></div>
    <div class="chip chip-level">
      <b data-id="level"></b>
      <div class="exp" role="progressbar" aria-label="經驗" aria-valuemin="0" aria-valuemax="100">
        <div class="exp-fill" data-id="fill"></div>
        <span data-id="exp"></span>
      </div>
    </div>
  `
  const find = (id: string) => hud.querySelector<HTMLElement>(`[data-id="${id}"]`)!
  const bar = hud.querySelector<HTMLElement>('.exp')!

  const render = (s: GameState) => {
    const progress = expProgress(s)
    find('coins').textContent = String(s.coins)
    find('gems').textContent = String(s.gems)
    find('level').textContent = `Lv.${s.level}`
    find('exp').textContent = progress.text
    find('fill').style.width = `${progress.ratio * 100}%`
    bar.setAttribute('aria-valuenow', String(Math.floor(progress.ratio * 100)))
  }
  subscribe(render)
  render(getState())
  return hud
}
