import { bakesToNextStar, canCraft, isRecipeUnlocked, masteryStars, orderReward, priceAtStars, stockValue, unitPrice } from '../core/economy'
import type { GameState } from '../core/state'
import { DECORATIONS } from '../data/decorations'
import { MATERIAL_PACKS, PERKS } from '../data/gemShop'
import { ISLANDS } from '../data/islands'
import { MATERIALS, type MaterialId } from '../data/materials'
import { MINIGAMES, type MiniGame, type MiniGameId } from '../data/minigames'
import { NPCS } from '../data/npcs'
import { MASTERY } from '../data/mastery'
import { RECIPES, type Recipe, type RecipeId } from '../data/recipes'
import { MINIGAME_MODULES } from '../minigames'
import { decorationIcon } from './decorationArt'
import { ISLAND_ICONS } from './islandArt'
import { GAME_ICONS, MATERIAL_ICONS, PERK_ICONS, RECIPE_ICONS } from './icons'
import { NPC_ART } from './npcArt'
import { FOOT_MARK } from '../ui/modal'

// tag 為純文字時包成標籤，HTML（按鈕）則直接放入
// extra 放卡片右側（熟練度星級欄）
function card(icon: string, name: string, detail: string, tag: string, locked = false, extra = ''): string {
  const side = tag.startsWith('<') ? tag : `<span class="tag">${tag}</span>`
  return `<li class="item${locked ? ' is-locked' : ''}">${icon}<b>${name}</b>${extra}<small>${detail}</small>${side}</li>`
}

// 分類篩選：目前選項只存在畫面上，不進存檔
type Filter = 'all' | 'bread' | 'cake' | 'ready'
type StarFilter = 'any' | 's0' | 's1' | 's2' | 's3' | 's4' | 's5'
const filters: Record<'oven' | 'shop', Filter> = { oven: 'all', shop: 'all' }
const starFilters: Record<'oven' | 'shop', StarFilter> = { oven: 'any', shop: 'any' }

// 材料查詢的篩選：全部／某座島／魔法（粉鑽商店）
let guideFilter = 'all'

export function setFilter(panel: string, value: string): void {
  if (panel === 'guide') {
    guideFilter = value
    return
  }
  if (!(panel in filters)) return
  if (value.startsWith('s') && value !== 'all') starFilters[panel as 'oven' | 'shop'] = value as StarFilter
  else filters[panel as 'oven' | 'shop'] = value as Filter
}

function filterBar(panel: 'oven' | 'shop', readyLabel: string): string {
  const options: [Filter, string][] = [['all', '全部'], ['bread', '麵包'], ['cake', '蛋糕'], ['ready', readyLabel]]
  const chips = options.map(
    ([v, label]) => `<button type="button" class="chip" data-filter="${v}" data-panel="${panel}" aria-pressed="${filters[panel] === v}">${label}</button>`,
  )
  const starOptions: [StarFilter, string][] = [['any', '任何星'], ['s0', '無星'], ['s1', '1★'], ['s2', '2★'], ['s3', '3★'], ['s4', '4★'], ['s5', '5★']]
  const starChips = starOptions.map(
    ([v, label]) => `<button type="button" class="chip" data-filter="${v}" data-panel="${panel}" aria-pressed="${starFilters[panel] === v}">${label}</button>`,
  )
  return `<div class="filters" role="group" aria-label="分類">${chips.join('')}<span class="filter-gap"></span>${starChips.join('')}</div>`
}


function matches(s: GameState, panel: 'oven' | 'shop', r: Recipe, ready: boolean): boolean {
  const f = filters[panel]
  const sf = starFilters[panel]
  const stars = masteryStars(s, r.id)
  return (f === 'all' || (f === 'ready' ? ready : r.type === f)) && (sf === 'any' || stars === Number(sf.slice(1)))
}

// 卡片上只放五顆星，有星數才亮；點下去才開星級視窗
function starColumn(s: GameState, id: RecipeId): string {
  const n = masteryStars(s, id)
  const stars = [1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('')
  return `<button type="button" class="star-btn" data-stars="${id}" aria-label="${RECIPES[id].name}熟練度 ${n} 星，點開看詳情">${stars}</button>`
}

// 星級視窗：各星級售價、目前星數、還差幾次升星
export function starsPanel(id: RecipeId): (s: GameState) => string {
  return (s) => {
    const n = masteryStars(s, id)
    const left = bakesToNextStar(s, id)
    const rows = MASTERY.thresholds.map((need, i) => {
      const star = i + 1
      return `<li class="item star-row${star <= n ? ' is-on' : ''}"><b>${'★'.repeat(star)}</b><small>累計烘焙 ${need} 個</small><span class="tag">售價 ${priceAtStars(id, star)}</span></li>`
    })
    const base = `<li class="item star-row${n === 0 ? ' is-on' : ''}"><b>☆ 無星</b><small>剛開始學</small><span class="tag">售價 ${priceAtStars(id, 0)}</span></li>`
    const note = left === null ? '熟練度已滿星，太厲害了！' : `已烤 ${s.baked[id]} 個，再烤 ${left} 個升到 ${n + 1} 星（售價 ${priceAtStars(id, n + 1)}）。`
    return `<div class="star-hero">${RECIPE_ICONS[id]}<p>${note}</p></div><ul class="star-table">${base}${rows.join('')}</ul>`
  }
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
  const games = Object.values(MINIGAMES).filter((g) => g.island === 'home')
  return gameList(s, games, '在這裡收集麵團和麵粉；其他材料要搭船到別的島。')
}

const gamesFor = (id: MaterialId) => Object.values(MINIGAMES).filter((g) => g.material === id)

const islandOf = (id: MaterialId) => ISLANDS[gamesFor(id)[0].island]

// 材料的來源：魔法材料在粉鑽商店，其餘是島嶼名稱
const sourceOf = (id: MaterialId) => (MATERIALS[id].magic ? '粉鑽商店' : islandOf(id).name)

// 材料去哪找：每種材料的島嶼與小遊戲，可直接搭船過去
function guideBar(): string {
  const options: [string, string][] = [['all', '全部'], ...Object.values(ISLANDS).map((i): [string, string] => [i.id, i.name]), ['magic', '魔法']]
  const chips = options.map(
    ([v, label]) => `<button type="button" class="chip" data-filter="${v}" data-panel="guide" aria-pressed="${guideFilter === v}">${label}</button>`,
  )
  return `<div class="filters" role="group" aria-label="島嶼">${chips.join('')}</div>`
}

export function guidePanel(s: GameState): string {
  const list = Object.values(MATERIALS).filter((m) => (guideFilter === 'magic' ? m.magic : !m.magic && (guideFilter === 'all' || islandOf(m.id).id === guideFilter)))
  const note = guideFilter === 'magic' ? '魔法材料不能靠小遊戲取得，要用粉鑽到粉鑽商店買。' : '每種材料只在特定的島上取得；魔法材料要到粉鑽商店買。'
  return guideBar() + cards(
    list.map((m) => {
      if (m.magic) return card(MATERIAL_ICONS[m.id], m.name, `庫存 ${s.materials[m.id]}`, '粉鑽商店')
      const island = islandOf(m.id)
      const games = gamesFor(m.id).map((g) => `${g.name}（Lv.${g.unlockLevel}）`).join('<br>')
      const detail = `${island.name}<br>庫存 ${s.materials[m.id]}<br>${games}`
      if (s.level < island.unlockLevel) return card(MATERIAL_ICONS[m.id], m.name, detail, `Lv.${island.unlockLevel} 解鎖`, true)
      const side = s.island === island.id ? '就在這座島' : `<button type="button" class="btn" data-island="${island.id}">搭船</button>`
      return card(MATERIAL_ICONS[m.id], m.name, detail, side)
    }),
    note,
  )
}

// 其他島上的地點：只列出該地點的小遊戲
export function gamePanel(ids: MiniGameId | MiniGameId[], note: string): (s: GameState) => string {
  const list = [ids].flat().map((id) => MINIGAMES[id])
  return (s) => gameList(s, list, note)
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

// 烤爐卡片上提示缺少的材料要去哪座島
function shortageNote(s: GameState, materials: Partial<Record<MaterialId, number>>): string {
  return (Object.entries(materials) as [MaterialId, number][])
    .filter(([id, n]) => s.materials[id] < n)
    .map(([id]) => `<br>缺${MATERIALS[id].name}：${sourceOf(id)}`)
    .join('')
}

function bakeButton(s: GameState, id: RecipeId): string {
  const short = !canCraft(s, id)
  return `<button type="button" class="btn" data-recipe="${id}"${short ? ' disabled' : ''}>${short ? '材料不足' : '烘焙'}</button>`
}

export function ovenPanel(s: GameState): string {
  const rows = Object.values(RECIPES)
    .filter((r) => matches(s, 'oven', r, isRecipeUnlocked(s, r.id) && canCraft(s, r.id)))
    .map((r) => {
      const locked = !isRecipeUnlocked(s, r.id)
      if (locked) return card(RECIPE_ICONS[r.id], r.name, recipeMaterials(r.materials), `Lv.${r.unlockLevel} 解鎖`, true)
      const detail = `${recipeMaterials(r.materials)}${shortageNote(s, r.materials)}`
      return card(RECIPE_ICONS[r.id], r.name, detail, bakeButton(s, r.id), false, starColumn(s, r.id))
    })
  const body = rows.length ? cards(rows, '用材料在火山烤爐烘焙成品，控溫成功可以多烤一些。') : '<p>這個分類現在沒有可烘焙的麵包。</p>'
  return filterBar('oven', '材料夠') + body
}

function sellButtons(id: RecipeId, stock: number): string {
  const off = stock > 0 ? '' : ' disabled'
  return `<span class="sell-actions"><button type="button" class="btn" data-sell="${id}" data-count="1"${off}>賣 1 個</button><button type="button" class="btn" data-sell="${id}" data-count="${stock}"${off}>賣光</button></span>`
}

export function shopPanel(s: GameState): string {
  const total = stockValue(s)
  const rows = Object.values(RECIPES)
    .filter((r) => matches(s, 'shop', r, s.products[r.id] > 0))
    .map((r) => {
      if (!isRecipeUnlocked(s, r.id)) return card(RECIPE_ICONS[r.id], r.name, `售價 ${r.price} 金幣`, `Lv.${r.unlockLevel} 解鎖`, true)
      const stock = s.products[r.id]
      const detail = `售價 ${unitPrice(s, r.id)} 金幣<br>庫存 ${stock}`
      return card(RECIPE_ICONS[r.id], r.name, detail, sellButtons(r.id, stock), false, starColumn(s, r.id))
    })
  const all = `<button type="button" class="btn btn-block" data-sell="all"${total ? '' : ' disabled'}>${total ? `全部賣出（+${total} 金幣）` : '沒有可賣的成品'}</button>`
  const body = rows.length ? cards(rows, '把烤好的成品賣給客人，換取金幣。想交訂單的成品記得留著。') : '<p>這個分類沒有成品可賣。</p>'
  return `<div class="awning" aria-hidden="true"></div>${filterBar('shop', '有庫存')}${body}${FOOT_MARK}${all}`
}

export function storagePanel(s: GameState): string {
  const materials = Object.values(MATERIALS).map((m) => card(MATERIAL_ICONS[m.id], m.name, sourceOf(m.id), `×${s.materials[m.id]}`))
  const products = Object.values(RECIPES)
    .filter((r) => s.products[r.id] > 0)
    .map((r) => card(RECIPE_ICONS[r.id], r.name, '成品', `×${s.products[r.id]}`))
  return `<h3>材料</h3>${cards(materials, '', ' cards-small')}<h3>成品</h3>${products.length ? cards(products, '', ' cards-small') : '<p>還沒有成品。</p>'}`
}

export function ordersPanel(s: GameState): string {
  const rows = s.orders.map((order, index) => {
    const { npc, recipe, count } = order
    const { coins, exp } = orderReward(s, order)
    const stock = s.products[recipe]
    const short = stock < count
    const detail = `想要${RECIPES[recipe].name} ×${count}<br>庫存 ${stock}<br>獎勵 ${coins} 金幣・經驗 ${exp}`
    const button = `<button type="button" class="btn" data-order="${index}"${short ? ' disabled' : ''}>${short ? '數量不足' : '交付'}</button>`
    return card(`<span class="order-art">${NPC_ART[npc]}${RECIPE_ICONS[recipe]}</span>`, NPCS[npc].name, detail, button)
  })
  return cards(rows, '把指定的麵包交給客人，獎勵比在小舖賣更好。交付後會貼上新訂單。')
}

export function codexPanel(s: GameState): string {
  const recipes = Object.values(RECIPES)
  const found = recipes.filter((r) => s.baked[r.id] > 0).length
  const rows = recipes.map((r) => {
    const count = s.baked[r.id]
    if (count > 0) return card(RECIPE_ICONS[r.id], r.name, `${r.intro}<br>售價 ${unitPrice(s, r.id)} 金幣`, `累計烤了 ${count} 個`, false, starColumn(s, r.id))
    const unknown = `<span class="silhouette">${RECIPE_ICONS[r.id]}</span>`
    const locked = !isRecipeUnlocked(s, r.id)
    return card(unknown, '？？？', locked ? '還不會做這個配方' : '到火山烤爐烤一次就能收錄', locked ? `Lv.${r.unlockLevel} 解鎖` : '尚未收錄', true)
  })
  return cards(rows, `已收錄 ${found}／${recipes.length} 種。`)
}

export function decorPanel(s: GameState): string {
  const rows = Object.values(DECORATIONS).filter((d) => !d.gems).map((d) => {
    const detail = `${d.intro}<br>價格 ${d.price} 金幣`
    if (s.decorations.includes(d.id)) return card(decorationIcon(d.id), d.name, detail, '已擺放')
    if (s.level < d.unlockLevel) return card(decorationIcon(d.id), d.name, detail, `Lv.${d.unlockLevel} 解鎖`, true)
    const poor = s.coins < d.price
    const button = `<button type="button" class="btn" data-buy="${d.id}"${poor ? ' disabled' : ''}>${poor ? '金幣不足' : '購買'}</button>`
    return card(decorationIcon(d.id), d.name, detail, button)
  })
  return cards(rows, '花金幣買裝飾，買下後會擺在暖暖烘焙島上。')
}

// 粉鑽商店：魔法材料禮包、稀有裝飾、永久加成
export function gemShopPanel(s: GameState): string {
  const gemButton = (attr: string, value: string, gems: number, done = '') => {
    if (done) return `<span class="tag">${done}</span>`
    const poor = s.gems < gems
    return `<button type="button" class="btn" data-${attr}="${value}"${poor ? ' disabled' : ''}>${poor ? '粉鑽不足' : `${gems} 粉鑽`}</button>`
  }
  const packs = MATERIAL_PACKS.map((p) => card(MATERIAL_ICONS[p.material], `${MATERIALS[p.material].name} ×${p.amount}`, `魔法材料・庫存 ${s.materials[p.material]}`, gemButton('pack', p.material, p.gems)))
  const decors = Object.values(DECORATIONS).filter((d) => d.gems).map((d) => {
    const detail = `${d.intro}<br>稀有裝飾`
    if (s.level < d.unlockLevel) return card(decorationIcon(d.id), d.name, detail, `Lv.${d.unlockLevel} 解鎖`, true)
    return card(decorationIcon(d.id), d.name, detail, gemButton('buy', d.id, d.gems!, s.decorations.includes(d.id) ? '已擺放' : ''))
  })
  const perks = Object.values(PERKS).map((p) => card(PERK_ICONS[p.id], p.name, `${p.intro}<br>永久加成`, gemButton('perk', p.id, p.gems, s.perks.includes(p.id) ? '已擁有' : '')))
  return `<p>目前有 ${s.gems} 粉鑽。粉鑽只能靠升級里程碑取得，慢慢存、挑想要的買。</p><h3>魔法材料</h3>${cards(packs)}<h3>稀有裝飾</h3>${cards(decors)}<h3>永久加成</h3>${cards(perks)}`
}
