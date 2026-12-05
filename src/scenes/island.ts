import { sell, sellAll } from '../core/economy'
import { getState, setState, type GameState } from '../core/state'
import type { MiniGameId } from '../data/minigames'
import { RECIPES, type RecipeId } from '../data/recipes'
import { playBaking, playMiniGame } from '../minigames/runner'
import { createHud } from '../ui/hud'
import { openModal } from '../ui/modal'
import { bindIslandNpcs, createCustomer, islandNpcs } from './npcs'
import { ISLAND_BG, SHOP_ART, STORAGE_ART, VOLCANO_ART, WORKSHOP_ART } from './art'
import { CLOUDS, ISLAND_DECOR } from './decor'
import { ovenPanel,shopPanel, storagePanel, workshopPanel } from './panels'

interface Spot {
  id: string
  name: string
  art: string
  panel: (s: GameState) => string
}

const SPOTS: readonly Spot[] = [
  { id: 'oven', name: '火山烤爐', art: VOLCANO_ART, panel: ovenPanel },
  { id: 'workshop', name: '遊戲工坊', art: WORKSHOP_ART, panel: workshopPanel },
  { id: 'shop', name: '麵包小舖', art: SHOP_ART, panel: shopPanel },
  { id: 'storage', name: '倉庫', art: STORAGE_ART, panel: storagePanel },
]

// 販售後彈窗保持開啟，回報收入並把焦點放回重繪後的按鈕
function handleSell(dialog: HTMLDialogElement, button: HTMLButtonElement): boolean {
  const target = button.dataset.sell as RecipeId | 'all'
  const count = Number(button.dataset.count)
  const before = getState()
  const next = target === 'all' ? sellAll(before) : sell(before, target, count)
  if (!next) return false
  const buttons = () => [...dialog.querySelectorAll<HTMLButtonElement>('[data-sell]')]
  const index = buttons().indexOf(button)
  setState(() => next)
  const again = buttons()[index]
  const focus = again && !again.disabled ? again : dialog.querySelector<HTMLButtonElement>('[data-id="close"]')
  focus?.focus()
  let status = dialog.querySelector('[role="status"]')
  if (!status) {
    status = document.createElement('p')
    status.className = 'sell-status'
    status.setAttribute('role', 'status')
    dialog.append(status)
  }
  const sold = target === 'all' ? '全部成品' : `${RECIPES[target].name} ×${count}`
  status.textContent = `賣出${sold}，獲得 ${next.coins - before.coins} 金幣！`
  return true
}

function openSpot(spot: Spot): void {
  const customer = spot.id === 'shop' ? createCustomer() : null
  const dialog = openModal(spot.name, customer ? (s) => customer.html() + spot.panel(s) : spot.panel)
  dialog.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-game], [data-recipe], [data-sell], [data-customer]')
    if (!button) return
    if ('customer' in button.dataset) return customer?.talk(dialog)
    if (button.dataset.sell) {
      if (handleSell(dialog, button)) customer?.thank(dialog)
      return
    }
    dialog.close()
    const { game, recipe } = button.dataset
    if (game) playMiniGame(game as MiniGameId)
    else playBaking(recipe as RecipeId)
  })
}

export function mountIsland(container: HTMLElement): void {
  container.innerHTML = `
    <main class="island-screen">
      <h1>暖暖烘焙島</h1>
      <div class="island-area">
        <div class="island">
          ${ISLAND_BG}
          ${ISLAND_DECOR}
          ${SPOTS.map((s) => `<button type="button" class="spot spot-${s.id}" data-spot="${s.id}">${s.art}<span>${s.name}</span></button>`).join('')}
          ${islandNpcs()}
          ${CLOUDS}
        </div>
      </div>
    </main>
  `
  container.querySelector('main')!.prepend(createHud())
  bindIslandNpcs(container)
  for (const spot of SPOTS) {
    container.querySelector(`[data-spot="${spot.id}"]`)!.addEventListener('click', () => openSpot(spot))
  }
}
