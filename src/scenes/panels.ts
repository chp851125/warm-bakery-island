import { canCraft, isRecipeUnlocked, orderReward, stockValue } from '../core/economy'
import type { GameState } from '../core/state'
import { ISLANDS } from '../data/islands'
import { MATERIALS, type MaterialId } from '../data/materials'
import { MINIGAMES, type MiniGame, type MiniGameId } from '../data/minigames'
import { NPCS } from '../data/npcs'
import { RECIPES, type RecipeId } from '../data/recipes'
import { OFFLINE_PARAMS } from '../data/shop'
import { MINIGAME_MODULES } from '../minigames'
import { ISLAND_ICONS } from './islandArt'
import { GAME_ICONS, MATERIAL_ICONS, RECIPE_ICONS } from './icons'
import { NPC_ART } from './npcArt'

// tag 為純文字時包成標籤，HTML（按鈕）則直接放入
function card(icon: string, name: string, detail: string, tag: string, locked = false): string {
  const side = tag.startsWith('<') ? tag : `<span class="tag">${tag}</span>`
  return `<li class="item${locked ? ' is-locked' : ''}">${icon}<b>${name}</b><small>${detail}</small>${side}</li>`
}

function cards(items: string[], note = '', extra = ''): string {
  return `${note ? `<p>${note}</p>` : ''}<ul class="cards${extra}">${items.join('')}</ul>`
}

function recipeMaterials(materials: Partial<Record<MaterialId, number>>): string {
  return (Object.entries(materials) as [MaterialId, number][])
    .map(([id, n]) => `${MATERIALS[id].name} ×${n}`)
    .join('、')
}

function playButton(s: GameState, g: MiniGame): string {
  const poor = s.coins < g.cost
  return `<button type="button" class="btn" data-game="${g.id}"${poor ? ' disabled' : ''}>${poor ? '金幣不足' : '開始'}</button>`
}

function gameList(s: GameState, games: readonly MiniGame[], note: string): string {
  return cards(
    games.map((g) => {
      const locked = s.level < g.unlockLevel
      const detail = `${g.hard ? '★困難・' : ''}花費 ${g.cost} 金幣<br>取得${MATERIALS[g.material].name}`
      if (locked) return card(GAME_ICONS[g.id], g.name, detail, `Lv.${g.unlockLevel} 解鎖`, true)
      return card(GAME_ICONS[g.id], g.name, detail, MINIGAME_MODULES[g.id] ? playButton(s, g) : '即將開放')
    }),
    note,
  )
}

export function workshopPanel(s: GameState): string {
  return gameList(s, Object.values(MINIGAMES), '玩小遊戲收集烘焙材料。')
}

// 其他島上的地點：只列出該地點的小遊戲
export function gamePanel(id: MiniGameId, note: string): (s: GameState) => string {
  return (s) => gameList(s, [MINIGAMES[id]], note)
}

export function dockPanel(s: GameState): string {
  return cards(
    Object.values(ISLANDS).map((i) => {
      if (s.level < i.unlockLevel) return card(ISLAND_ICONS[i.id], i.name, i.intro, `Lv.${i.unlockLevel} 解鎖`, true)
      const side = s.island === i.id ? '目前位置' : `<button type="button" class="btn" data-island="${i.id}">搭船</button>`
      return card(ISLAND_ICONS[i.id], i.name, i.intro, side)
    }),
    '搭小船到其他島嶼逛逛。',
  )
}

function bakeButton(s: GameState, id: RecipeId): string {
  const short = !canCraft(s, id)
  return `<button type="button" class="btn" data-recipe="${id}"${short ? ' disabled' : ''}>${short ? '材料不足' : '烘焙'}</button>`
}

export function ovenPanel(s: GameState): string {
  return cards(
    Object.values(RECIPES).map((r) => {
      const locked = !isRecipeUnlocked(s, r.id)
      return card(RECIPE_ICONS[r.id], r.name, recipeMaterials(r.materials),locked ? `Lv.${r.unlockLevel} 解鎖` : bakeButton(s, r.id), locked)
    }),
    '用材料在火山烤爐烘焙成品，控溫成功可以多烤一些。',
  )
}

function sellButtons(id: RecipeId, stock: number): string {
  const off = stock > 0 ? '' : ' disabled'
  return `<span class="sell-actions"><button type="button" class="btn" data-sell="${id}" data-count="1"${off}>賣 1 個</button><button type="button" class="btn" data-sell="${id}" data-count="${stock}"${off}>賣光</button></span>`
}

function offlineNote(): string {
  const { saleIntervalMs, maxMs } = OFFLINE_PARAMS
  return `離開遊戲時，每 ${saleIntervalMs / 60000} 分鐘自動賣出 1 個，最多累積 ${maxMs / 3600000} 小時。`
}

export function shopPanel(s: GameState): string {
  const total = stockValue(s)
  const rows = Object.values(RECIPES).map((r) => {
    if (!isRecipeUnlocked(s, r.id)) return card(RECIPE_ICONS[r.id], r.name, `售價 ${r.price} 金幣`, `Lv.${r.unlockLevel} 解鎖`, true)
    const stock = s.products[r.id]
    return card(RECIPE_ICONS[r.id], r.name,`售價 ${r.price} 金幣<br>庫存 ${stock}`, sellButtons(r.id, stock))
  })
  const all = `<button type="button" class="btn btn-block" data-sell="all"${total ? '' : ' disabled'}>${total ? `全部賣出（+${total} 金幣）` : '沒有可賣的成品'}</button>`
  return `<div class="awning" aria-hidden="true"></div>${cards(rows, `把烤好的成品賣給客人，換取金幣。${offlineNote()}`)}${all}`
}

export function storagePanel(s: GameState): string {
  const materials = Object.values(MATERIALS).map((m) => card(MATERIAL_ICONS[m.id], m.name, '材料', `×${s.materials[m.id]}`))
  const products = Object.values(RECIPES)
    .filter((r) => s.products[r.id] > 0)
    .map((r) => card(RECIPE_ICONS[r.id], r.name, '成品', `×${s.products[r.id]}`))
  return `<h3>材料</h3>${cards(materials, '', ' cards-small')}<h3>成品</h3>${products.length ? cards(products, '', ' cards-small') : '<p>還沒有成品。</p>'}`
}

export function ordersPanel(s: GameState): string {
  const rows = s.orders.map((order, index) => {
    const { npc, recipe, count } = order
    const { coins, exp } = orderReward(order)
    const stock = s.products[recipe]
    const short = stock < count
    const detail = `想要${RECIPES[recipe].name} ×${count}<br>庫存 ${stock}<br>獎勵 ${coins} 金幣・經驗 ${exp}`
    const button = `<button type="button" class="btn" data-order="${index}"${short ? ' disabled' : ''}>${short ? '數量不足' : '交付'}</button>`
    return card(`<span class="order-art">${NPC_ART[npc]}${RECIPE_ICONS[recipe]}</span>`, NPCS[npc].name, detail, button)
  })
  return cards(rows, '把指定的麵包交給客人，獎勵比在小舖賣更好。交付後會貼上新訂單。')
}
