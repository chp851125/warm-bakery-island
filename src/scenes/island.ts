import type { GameState } from '../core/state'
import type { MiniGameId } from '../data/minigames'
import type { RecipeId } from '../data/recipes'
import { playBaking, playMiniGame } from '../minigames/runner'
import { createHud } from '../ui/hud'
import { openModal } from '../ui/modal'
import { ISLAND_BG, SHOP_ART, STORAGE_ART, VOLCANO_ART, WORKSHOP_ART } from './art'
import { ovenPanel, shopPanel, storagePanel, workshopPanel } from './panels'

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

function openSpot(spot: Spot): void {
  const dialog = openModal(spot.name, spot.panel)
  dialog.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-game], [data-recipe]')
    if (!button) return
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
          ${SPOTS.map((s) => `<button type="button" class="spot spot-${s.id}" data-spot="${s.id}">${s.art}<span>${s.name}</span></button>`).join('')}
        </div>
      </div>
    </main>
  `
  container.querySelector('main')!.prepend(createHud())
  for (const spot of SPOTS) {
    container.querySelector(`[data-spot="${spot.id}"]`)!.addEventListener('click', () => openSpot(spot))
  }
}
