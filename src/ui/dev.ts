import { addCoins, addExp, addMaterial } from '../core/economy'
import { setState, type GameState } from '../core/state'
import { DEV_GRANTS } from '../data/dev'
import { LEVEL_EXP, MAX_LEVEL } from '../data/levels'
import type { MaterialId } from '../data/materials'
import { openModal } from './modal'

// 補足經驗升到指定等級，走正常升級流程（里程碑粉鑽照發）
function levelTo(s: GameState, level: number): GameState {
  return addExp(s, Math.max(0, LEVEL_EXP[level - 1] - s.exp))
}

const ACTIONS: Record<string, { label: string; run: (s: GameState) => GameState }> = {
  next: { label: '升 1 級', run: (s) => levelTo(s, Math.min(MAX_LEVEL, s.level + 1)) },
  max: { label: '直接滿級', run: (s) => levelTo(s, MAX_LEVEL) },
  coins: { label: `金幣 +${DEV_GRANTS.coins}`, run: (s) => addCoins(s, DEV_GRANTS.coins) },
  gems: { label: `粉鑽 +${DEV_GRANTS.gems}`, run: (s) => ({ ...s, gems: s.gems + DEV_GRANTS.gems }) },
  materials: {
    label: `全部材料 +${DEV_GRANTS.materials}`,
    run: (s) => (Object.keys(s.materials) as MaterialId[]).reduce((acc, id) => addMaterial(acc, id, DEV_GRANTS.materials), s),
  },
  products: {
    label: `全部麵包 +${DEV_GRANTS.products}`,
    run: (s) => ({
      ...s,
      products: Object.fromEntries(Object.entries(s.products).map(([id, n]) => [id, n + DEV_GRANTS.products])) as GameState['products'],
    }),
  },
}

function render(s: GameState): string {
  const buttons = Object.entries(ACTIONS)
    .map(([id, a]) => `<button type="button" class="btn" data-dev="${id}">${a.label}</button>`)
    .join('')
  return `<p>目前 Lv.${s.level}。這裡的變更會直接寫進存檔。</p><div class="dev-actions">${buttons}</div>`
}

// 只有網址帶 ?dev 時才出現入口
export function initDevMode(): void {
  if (!new URLSearchParams(location.search).has('dev')) return
  const open = document.createElement('button')
  open.type = 'button'
  open.className = 'btn dev-open'
  open.textContent = '開發'
  open.addEventListener('click', () => {
    openModal('開發模式', render).addEventListener('click', (e) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>('[data-dev]')?.dataset.dev
      if (id) setState(ACTIONS[id].run)
    })
  })
  document.body.append(open)
}
