import { claimDaily, dateKey, markDailyClaimed, shouldAutoShowDaily, spinWheel } from '../core/extras'
import { playChime } from '../ui/sound'
import { buyMaterial, buyPack, buyPerk, deliverOrder, orderReward, sell, sellAll, travel } from '../core/economy'
import { getState, setState, subscribe, type GameState } from '../core/state'
import { PERKS, type PerkId } from '../data/gemShop'
import { MATERIALS, type MaterialId } from '../data/materials'
import { ISLANDS, type IslandId } from '../data/islands'
import type { MiniGameId } from '../data/minigames'
import { NPCS } from '../data/npcs'
import { RECIPES, type RecipeId } from '../data/recipes'
import { levelUpNotice, playBaking, playMiniGame } from '../minigames/runner'
import { createHud } from '../ui/hud'
import { openModal } from '../ui/modal'
import { bindIslandNpcs, createCustomer, islandNpcs } from './npcs'
import { CODEX_ART, DECOR_ART, GEM_ART, ISLAND_BG, SHOP_ART, ORDER_BOARD_ART, STORAGE_ART, VOLCANO_ART, WORKSHOP_ART } from './art'
import { CLOUDS, ISLAND_DECOR } from './decor'
import { CLOUD_GROUND, CLOUDHILL_ART, SUGAR_ART, DRUM_ART, APPLE_ART, LEMON_ART, ORCHARD_GROUND, PEACH_ART, CHERRY_ART, GRAPE_ART, JAM_ART, CASTLE_ART, BARN_ART, BERRY_GROUND, CHOCO_ART, COCOA_ART, COCOA_GROUND, COOP_ART, FARM_GROUND, FIELD_ART, HIVE_ART, MILK_ART, MILL_ART, PIPING_ART } from './islandArt'
import { WHEEL } from '../data/extras'
import { getWheelAngle, setWheelAngle, resetPanelState, setSellQty, dailyPanel, masteryPanel, wheelPanel, starsPanel, codexPanel, decorPanel, dockPanel, gamePanel, gemShopPanel, guidePanel, ordersPanel, ovenPanel, setFilter, shopPanel, storagePanel, workshopPanel } from './panels'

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

// 畫面下方的工具列，不佔島上空間
const TOOLS: readonly (Spot & { label: string })[] = [
  { id: 'guide', label: '找材料', name: '材料去哪找', art: '', panel: guidePanel },
  { id: 'daily', label: '每日獎勵', name: '每日登入獎勵', art: '', panel: dailyPanel },
  { id: 'wheel', label: '幸運轉盤', name: '幸運轉盤', art: '', panel: wheelPanel },
  { id: 'mastery', label: '熟練度', name: '麵包熟練度總覽', art: '', panel: masteryPanel },
]

const SCENES: Readonly<Record<IslandId, Scene>> = {
  home: {
    ground: ISLAND_BG + ISLAND_DECOR,
    spots: [
      { id: 'oven', name: '火山烤爐', art: VOLCANO_ART, panel: ovenPanel },
      { id: 'workshop', name: '遊戲工坊', art: WORKSHOP_ART, panel: workshopPanel },
      { id: 'shop', name: '麵包小舖', art: SHOP_ART, panel: shopPanel },
      { id: 'storage', name: '倉庫', art: STORAGE_ART, panel: storagePanel },
      { id: 'orders', name: '訂單板', art: ORDER_BOARD_ART, panel: ordersPanel },
      { id: 'gems', name: '粉鑽商店', art: GEM_ART, panel: gemShopPanel },
      { id: 'codex', name: '麵包圖鑑', art: CODEX_ART, panel: codexPanel },
      { id: 'decor', name: '材料雜貨鋪', art: DECOR_ART, panel: decorPanel },
    ],
  },
  cocoa: {
    ground: COCOA_GROUND,
    spots: [
      { id: 'cocoa', name: '可可樹屋', art: COCOA_ART, panel: gamePanel(['cocoaCrack', 'colorWord'], '敲開可可果，或幫糖衣配上對的顏色。') },
      { id: 'choco', name: '巧克力瀑布', art: CHOCO_ART, panel: gamePanel(['chocolateCatch', 'riverDodge', 'cupShuffle'], '接住巧克力球、駕船閃石頭，或玩杯子猜猜看。') },
      { id: 'hive', name: '蜜蜂花圃', art: HIVE_ART, panel: gamePanel(['honeyFlower', 'honeyMaze'], '跟著小蜜蜂採花蜜，或帶牠穿過迷宮。') },
      { id: 'castle', name: '餅乾城堡', art: CASTLE_ART, panel: gamePanel(['brickBreak', 'cookieRun'], '用餅乾板打碎磚牆，或跟著餅乾小兵一起快跑。') },
    ],
  },
  farm: {
    ground: FARM_GROUND,
    spots: [
      { id: 'mill', name: '風車蛋糕坊', art: MILL_ART, panel: gamePanel(['cakeStack', 'cakeSlot'], '把蛋糕疊得高高的，或拉一把蛋糕拉霸。') },
      { id: 'coop', name: '咕咕雞舍', art: COOP_ART, panel: gamePanel(['eggDrop', 'eggCount'], '母雞下蛋了，接蛋黃或數數有幾顆蛋。') },
      { id: 'barn', name: '挑蛋穀倉', art: BARN_ART, panel: gamePanel(['eggSort', 'hayHanoi'], '依顏色把雞蛋放進籃子，或把麥桿堆搬到對面。') },
      { id: 'milk', name: '牛奶小站', art: MILK_ART, panel: gamePanel(['milkMix', 'butterChurn', 'milkRhythm'], '裝牛奶、攪奶油，或跟著節拍擠牛奶。') },
    ],
  },
  berry: {
    ground: BERRY_GROUND,
    spots: [
      { id: 'field', name: '草莓田', art: FIELD_ART, panel: gamePanel(['berryMemory', 'berryOdd', 'berryOrder'], '翻牌配對、找不同，或照順序點草莓。') },
      { id: 'piping', name: '擠花小屋', art: PIPING_ART, panel: gamePanel(['pipingMemory', 'icingTrace'], '記住順序擠出奶油花，或沿著線描出糖霜。') },
      { id: 'jam', name: '藍莓果醬坊', art: JAM_ART, panel: gamePanel(['jamStir', 'jarMatch'], '攪拌藍莓醬別燒焦，或把果醬罐消消看。') },
    ],
  },
  orchard: {
    ground: ORCHARD_GROUND,
    spots: [
      { id: 'apple', name: '蘋果樹林', art: APPLE_ART, panel: gamePanel(['applePick', 'applePour'], '搖樹摘熟蘋果，或把蘋果汁倒到剛剛好。') },
      { id: 'lemon', name: '檸檬汁攤', art: LEMON_ART, panel: gamePanel(['lemonSqueeze', 'lemonMath'], '用力擠檸檬汁，或幫攤位算帳。') },
      { id: 'peach', name: '蜜桃小屋', art: PEACH_ART, panel: gamePanel(['peachPick', 'peachSeesaw'], '挑出最大的蜜桃，或讓蜜桃在蹺蹺板上不掉下去。') },
      { id: 'grape', name: '葡萄園', art: GRAPE_ART, panel: gamePanel(['grapeWash', 'grapeStomp'], '把葡萄擦乾淨，或用腳丫踩出葡萄汁。') },
      { id: 'cherry', name: '櫻桃園', art: CHERRY_ART, panel: gamePanel(['sliceFruit', 'cherryShadow'], '切開掉下來的櫻桃，或玩影子配對。') },
    ],
  },
  cloud: {
    ground: CLOUD_GROUND,
    spots: [
      { id: 'cloudhill', name: '棉花糖雲丘', art: CLOUDHILL_ART, panel: gamePanel(['cloudHop', 'balloonPop'], '跳上一層層的雲，或戳破指定顏色的氣球。') },
      { id: 'sugar', name: '糖霜工坊', art: SUGAR_ART, panel: gamePanel(['sugarClaw', 'sugarSlide'], '夾起輸送帶上的糖果，或排好糖塊拼圖。') },
      { id: 'drum', name: '雲端鼓台', art: DRUM_ART, panel: gamePanel(['drumLane', 'arrowDash'], '跟著音符打鼓，或照箭頭快速按方向。') },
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
  dialog.querySelector('[data-id="status"]')!.innerHTML = message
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
  const { coins, exp } = orderReward(before, order)
  const { name, thanks } = NPCS[order.npc]
  const message = `<p>${name}：${thanks}<br>獲得 ${coins} 金幣、經驗 +${exp}</p>${levelUpNotice(before, next)}`
  applyInPanel(dialog, button, 'data-order', next, message)
}

function handleBuy(dialog: HTMLDialogElement, button: HTMLButtonElement): void {
  const id = button.dataset.buy as MaterialId
  const count = Number(button.dataset.count) || 1
  const next = buyMaterial(getState(), id, count)
  if (next) applyInPanel(dialog, button, 'data-buy', next, `買了${MATERIALS[id].name} ×${count}！`)
}

const SPIN_MS = 4200
let spinning = false

// 轉盤：先轉動畫，停下來才結算（轉到一半關掉視窗也會結算）
function spinWheelAnimated(dialog: HTMLDialogElement): void {
  const wheel = dialog.querySelector<HTMLElement>('[data-id="wheel"]')
  const button = dialog.querySelector<HTMLButtonElement>('[data-extra="wheel"]')
  const result = spinWheel(getState(), dateKey())
  if (!result || !wheel || spinning) return
  spinning = true
  if (button) button.disabled = true
  const slice = 360 / WHEEL.slots.length
  const current = getWheelAngle()
  const center = (result.index + 0.5) * slice
  const jitter = (Math.random() - 0.5) * slice * 0.7
  const target = current + 360 * 5 + ((((-center - jitter - current) % 360) + 360) % 360)
  setWheelAngle(target)
  wheel.style.transition = `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.7, 0.1, 1)`
  wheel.getBoundingClientRect() // 先套用起始角度再轉
  wheel.style.transform = `rotate(${target}deg)`
  let done = false
  const finish = () => {
    if (done) return
    done = true
    spinning = false
    setState(() => result.state)
    playChime()
    const status = dialog.querySelector('[data-id="status"]')
    if (status) status.textContent = `轉到了：${result.label}！`
  }
  const timer = window.setTimeout(finish, SPIN_MS + 100)
  dialog.addEventListener('close', () => {
    window.clearTimeout(timer)
    finish()
  }, { once: true })
}

function handleExtra(dialog: HTMLDialogElement, kind: string): void {
  const status = dialog.querySelector('[data-id="status"]')!
  const before = getState()
  if (kind === 'daily') {
    const next = claimDaily(before, dateKey())
    if (!next) return
    setState(() => next)
    markDailyClaimed(dateKey())
    playChime()
    status.textContent = '領取成功！今天的獎勵已放進背包。'
    return
  }
  status.textContent = ''
  spinWheelAnimated(dialog)
}

// 數量輸入：夾在 1～max，並就地更新跟著數量走的按鈕（不重繪，長按才不會中斷）
function setQty(item: Element, raw: number, writeInput: boolean): void {
  const input = item.querySelector<HTMLInputElement>('.qty-input')
  if (!input) return
  const max = Number(input.max) || 1
  const n = Math.min(max, Math.max(1, Math.floor(raw) || 1))
  if (writeInput || n !== raw) input.value = String(n)
  setSellQty(input.dataset.qty!, n)
  const state = getState()
  for (const b of item.querySelectorAll<HTMLButtonElement>('[data-follow-qty]')) {
    b.dataset.count = String(n)
    const unit = Number(b.dataset.unit)
    if (!unit) continue
    const currency = b.dataset.currency as 'coins' | 'gems'
    const cost = unit * n
    const word = currency === 'coins' ? '金幣' : '粉鑽'
    const poor = state[currency] < cost
    b.disabled = poor
    b.textContent = poor ? `${word}不足` : `買（${cost} ${word}）`
  }
}

// 按住 ＋－ 連續加減：先等一下，再越按越快
function bindQtySteppers(dialog: HTMLDialogElement): void {
  let timer = 0
  const stop = () => {
    window.clearTimeout(timer)
    window.clearInterval(timer)
  }
  const step = (item: Element, delta: number) => {
    const input = item.querySelector<HTMLInputElement>('.qty-input')
    if (input) setQty(item, (Number(input.value) || 1) + delta, true)
  }
  dialog.addEventListener('pointerdown', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-step]')
    const item = button?.closest('.item')
    if (!button || !item || e.button !== 0) return
    const delta = Number(button.dataset.step)
    let ticks = 0
    step(item, delta)
    stop()
    timer = window.setTimeout(() => {
      timer = window.setInterval(() => {
        ticks += 1
        step(item, delta * (ticks < 10 ? 1 : ticks < 25 ? 5 : 20))
      }, 90)
    }, 380)
  })
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) dialog.addEventListener(type, stop, true)
  dialog.addEventListener('close', stop)
  dialog.addEventListener('contextmenu', (e) => {
    if ((e.target as Element).closest('.qty')) e.preventDefault()
  })
  // 鍵盤（Enter／空白鍵）觸發的點擊沒有 pointerdown，補一次
  dialog.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-step]')
    const item = button?.closest('.item')
    if (button && item && e.detail === 0) step(item, Number(button.dataset.step))
  })
  dialog.addEventListener('input', (e) => {
    const input = e.target as HTMLInputElement
    const item = input.closest('.item')
    if (input.classList.contains('qty-input') && item && input.value !== '') setQty(item, Number(input.value), false)
  })
  dialog.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement
    const item = input.closest('.item')
    if (input.classList.contains('qty-input') && item) setQty(item, Number(input.value), true)
  })
}

function handleGem(dialog: HTMLDialogElement, button: HTMLButtonElement): void {
  const { pack, perk } = button.dataset
  if (pack) {
    const count = Number(button.dataset.count) || 1
    const next = buyPack(getState(), pack as MaterialId, count)
    if (next) applyInPanel(dialog, button, 'data-pack', next, `獲得${MATERIALS[pack as MaterialId].name} ×${count} 份！`)
  } else {
    const next = buyPerk(getState(), perk as PerkId)
    if (next) applyInPanel(dialog, button, 'data-perk', next, `${PERKS[perk as PerkId].name}生效了！`)
  }
}

// 抵達後畫面由訂閱重繪，焦點放到新島的碼頭
function sail(id: IslandId): void {
  const next = travel(getState(), id)
  if (!next) return
  setState(() => next)
  document.querySelector<HTMLButtonElement>('[data-spot="dock"]')?.focus()
}

function openSpot(spot: Spot): void {
  resetPanelState()
  const customer = spot.id === 'shop' ? createCustomer() : null
  const dialog = openModal(spot.name, customer ? (s) => customer.html() + spot.panel(s) : spot.panel)
  bindQtySteppers(dialog)
  dialog.addEventListener('click', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-game], [data-recipe], [data-sell], [data-order], [data-buy], [data-pack], [data-perk], [data-customer], [data-island], [data-filter], [data-stars], [data-extra], [data-stock]')
    if (!button) return
    if (button.dataset.filter) {
      setFilter(button.dataset.panel!, button.dataset.filter)
      dialog.dispatchEvent(new Event('refresh'))
      return
    }
    if (button.dataset.stock) {
      openModal('目前庫存', storagePanel)
      return
    }
    if (button.dataset.extra) return handleExtra(dialog, button.dataset.extra)
    if (button.dataset.stars) {
      openModal('熟練度星級', starsPanel(button.dataset.stars as RecipeId))
      return
    }
    if ('customer' in button.dataset) return customer?.talk(dialog)
    if (button.dataset.sell) {
      if (handleSell(dialog, button)) customer?.thank(dialog)
      return
    }
    if (button.dataset.order) return handleOrder(dialog, button)
    if (button.dataset.buy) return handleBuy(dialog, button)
    if (button.dataset.pack || button.dataset.perk) return handleGem(dialog, button)
    dialog.close()
    const { game, recipe, island } = button.dataset
    if (island) return sail(island as IslandId)
    if (game) playMiniGame(game as MiniGameId, 'challenge' in button.dataset)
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
  const toolbar = document.createElement('nav')
  toolbar.className = 'toolbar'
  for (const tool of TOOLS) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'btn'
    button.textContent = tool.label
    button.addEventListener('click', () => openSpot(tool))
    toolbar.append(button)
  }
  screen.append(toolbar)
  if (shouldAutoShowDaily(getState(), dateKey())) openSpot(TOOLS.find((x) => x.id === 'daily')!)
  let current = getState().island
  renderIsland(screen, current)
  // 搭船、重新開始、匯入存檔都可能換島
  subscribe((s) => {
    if (s.island !== current) {
      current = s.island
      renderIsland(screen, current)
    }
  })
}
