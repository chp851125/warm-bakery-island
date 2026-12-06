import { deliverOrder, orderReward, sell, sellAll, travel } from '../core/economy'
import { getState, setState, subscribe, type GameState } from '../core/state'
import { ISLANDS, type IslandId } from '../data/islands'
import type { MiniGameId } from '../data/minigames'
import { NPCS } from '../data/npcs'
import { RECIPES, type RecipeId } from '../data/recipes'
import { levelUpNotice, playBaking, playMiniGame } from '../minigames/runner'
import { createHud } from '../ui/hud'
import { openModal } from '../ui/modal'
import { bindIslandNpcs, createCustomer, islandNpcs } from './npcs'
import { ISLAND_BG, SHOP_ART, ORDER_BOARD_ART, STORAGE_ART, VOLCANO_ART, WORKSHOP_ART } from './art'
import { CLOUDS, ISLAND_DECOR } from './decor'
import { BARN_ART, BERRY_GROUND, CHOCO_ART, COCOA_ART, COCOA_GROUND, COOP_ART, FARM_GROUND, FIELD_ART, MILL_ART, PIPING_ART } from './islandArt'
import { dockPanel, gamePanel, guidePanel, ordersPanel, ovenPanel, shopPanel, storagePanel, workshopPanel } from './panels'

interface Spot {
  id: string
  name: string
  art: string
  panel: (s: GameState) => string
}

interface Scene {
  ground: string // 底圖與裝飾
  spots: readonly Spot[]
}

// 碼頭沒有建築插圖：小船畫在底圖上
const DOCK_SPOT: Spot = { id: 'dock', name: '碼頭', art: '', panel: dockPanel }

const GUIDE_SPOT: Spot = { id: 'guide', name: '材料去哪找', art: '', panel: guidePanel }

const SCENES: Readonly<Record<IslandId, Scene>> = {
  home: {
    ground: ISLAND_BG + ISLAND_DECOR,
    spots: [
      { id: 'oven', name: '火山烤爐', art: VOLCANO_ART, panel: ovenPanel },
      { id: 'workshop', name: '遊戲工坊', art: WORKSHOP_ART, panel: workshopPanel },
      { id: 'shop', name: '麵包小舖', art: SHOP_ART, panel: shopPanel },
      { id: 'storage', name: '倉庫', art: STORAGE_ART, panel: storagePanel },
      { id: 'orders', name: '訂單板', art: ORDER_BOARD_ART, panel: ordersPanel },
    ],
  },
  cocoa: {
    ground: COCOA_GROUND,
    spots: [
      { id: 'cocoa', name: '可可樹屋', art: COCOA_ART, panel: gamePanel('cocoaCrack', '把樹上摘下的可可果敲開。') },
      { id: 'choco', name: '巧克力瀑布', art: CHOCO_ART, panel: gamePanel('chocolateCatch', '接住瀑布濺出的巧克力球。') },
    ],
  },
  farm: {
    ground: FARM_GROUND,
    spots: [
      { id: 'mill', name: '風車蛋糕坊', art: MILL_ART, panel: gamePanel('cakeStack', '用農場雞蛋做蛋糕，疊得高高的。') },
      { id: 'coop', name: '咕咕雞舍', art: COOP_ART, panel: gamePanel('eggDrop', '母雞下蛋了，把蛋黃接好。') },
      { id: 'barn', name: '挑蛋穀倉', art: BARN_ART, panel: gamePanel('eggSort', '依顏色把雞蛋放進籃子。') },
    ],
  },
  berry: {
    ground: BERRY_GROUND,
    spots: [
      { id: 'field', name: '草莓田', art: FIELD_ART, panel: gamePanel('berryMemory', '找出成對的草莓。') },
      { id: 'piping', name: '擠花小屋', art: PIPING_ART, panel: gamePanel('pipingMemory', '照著順序擠出草莓奶油花。') },
    ],
  },
}

// 販售、交付訂單後彈窗保持開啟：套用新狀態、焦點放回重繪後的同一顆按鈕、回報結果
function applyInPanel(dialog: HTMLDialogElement, button: HTMLButtonElement, attr: string, next: GameState, message: string): void {
  const buttons = () => [...dialog.querySelectorAll<HTMLButtonElement>(`[${attr}]`)]
  const index = buttons().indexOf(button)
  setState(() => next)
  const again = buttons()[index]
  const focus = again && !again.disabled ? again : dialog.querySelector<HTMLButtonElement>('[data-id="close"]')
  focus?.focus()
  let status = dialog.querySelector('[data-id="status"]')
  if (!status) {
    status = document.createElement('div')
    status.className = 'panel-status'
    status.setAttribute('data-id', 'status')
    status.setAttribute('role', 'status')
    dialog.append(status)
  }
  status.innerHTML = message
}

function handleSell(dialog: HTMLDialogElement, button: HTMLButtonElement): boolean {
  const target = button.dataset.sell as RecipeId | 'all'
  const count = Number(button.dataset.count)
  const before = getState()
  const next = target === 'all' ? sellAll(before) : sell(before, target, count)
  if (!next) return false
  const sold = target === 'all' ? '全部成品' : `${RECIPES[target].name} ×${count}`
  applyInPanel(dialog, button, 'data-sell', next, `賣出${sold}，獲得 ${next.coins - before.coins} 金幣！`)
  return true
}

function handleOrder(dialog: HTMLDialogElement, button: HTMLButtonElement): void {
  const index = Number(button.dataset.order)
  const before = getState()
  const next = deliverOrder(before, index)
  if (!next) return
  const order = before.orders[index]
  const { coins, exp } = orderReward(order)
  const { name, thanks } = NPCS[order.npc]
  const message = `<p>${name}：${thanks}<br>獲得 ${coins} 金幣、經驗 +${exp}</p>${levelUpNotice(before, next)}`
  applyInPanel(dialog, button, 'data-order', next, message)
}

// 抵達後畫面由訂閱重繪，焦點放到新島的碼頭
function sail(id: IslandId): void {
  const next = travel(getState(), id)
  if (!next) return
  setState(() => next)
  document.querySelector<HTMLButtonElement>('[data-spot="dock"]')?.focus()
}

function openSpot(spot: Spot): void {
  const customer = spot.id === 'shop' ? createCustomer() : null
  const dialog = openModal(spot.name, customer ? (s) => customer.html() + spot.panel(s) : spot.panel)
  dialog.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-game], [data-recipe], [data-sell], [data-order], [data-customer], [data-island]')
    if (!button) return
    if ('customer' in button.dataset) return customer?.talk(dialog)
    if (button.dataset.sell) {
      if (handleSell(dialog, button)) customer?.thank(dialog)
      return
    }
    if (button.dataset.order) return handleOrder(dialog, button)
    dialog.close()
    const { game, recipe, island } = button.dataset
    if (island) return sail(island as IslandId)
    if (game) playMiniGame(game as MiniGameId)
    else playBaking(recipe as RecipeId)
  })
}

function renderIsland(screen: Element, id: IslandId): void {
  const { ground, spots } = SCENES[id]
  const { name, walkers } = ISLANDS[id]
  const all = [...spots, DOCK_SPOT]
  screen.querySelector('h1')!.textContent = name
  const island = screen.querySelector('.island')!
  island.innerHTML = `
    ${ground}
    ${all.map((s) => `<button type="button" class="spot spot-${s.id}" data-spot="${s.id}">${s.art}<span>${s.name}</span></button>`).join('')}
    ${islandNpcs(walkers)}
    ${CLOUDS}
  `
  bindIslandNpcs(island, walkers)
  for (const spot of all) {
    island.querySelector(`[data-spot="${spot.id}"]`)!.addEventListener('click', () => openSpot(spot))
  }
}

export function mountIsland(container: HTMLElement): void {
  container.innerHTML = `
    <main class="island-screen">
      <h1></h1>
      <div class="island-area">
        <div class="island"></div>
      </div>
    </main>
  `
  const screen = container.querySelector('main')!
  screen.prepend(createHud())
  const guide = document.createElement('button')
  guide.type = 'button'
  guide.className = 'btn guide-open'
  guide.textContent = '找材料'
  guide.addEventListener('click', () => openSpot(GUIDE_SPOT))
  screen.append(guide)
  let current = getState().island
  renderIsland(screen, current)
  // 搭船、重新開始、匯入存檔都可能換島
  subscribe((s) => {
    if (s.island === current) return
    current = s.island
    renderIsland(screen, current)
  })
}
