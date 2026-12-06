import { canClaimDaily, dateKey, isFreeSpin, nextStreak } from '../core/extras'
import { DAILY_REWARDS, WHEEL, type Reward } from '../data/extras'
import { bakesToNextStar, canCraft, isRecipeUnlocked, masteryStars, orderReward, priceAtStars, stockValue, unitPrice } from '../core/economy'
import type { GameState } from '../core/state'
import { MATERIAL_SHOP_PRICES } from '../data/materialShop'
import { MATERIAL_PACKS, PERKS } from '../data/gemShop'
import { ISLANDS } from '../data/islands'
import { MATERIALS, type MaterialId } from '../data/materials'
import { CHALLENGE, MINIGAMES, type MiniGame, type MiniGameId } from '../data/minigames'
import { NPCS } from '../data/npcs'
import { MASTERY } from '../data/mastery'
import { RECIPES, type Recipe, type RecipeId } from '../data/recipes'
import { MINIGAME_MODULES } from '../minigames'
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
const filters: Record<'oven' | 'shop', Filter> = { oven: 'all', shop: 'all' }
// 星級篩選是多選：空集合＝不限
const starFilters: Record<'oven' | 'shop', Set<number>> = { oven: new Set(), shop: new Set() }

// 材料查詢的篩選：全部／某座島／魔法（粉鑽商店）
let guideFilter = 'all'

// 每次打開面板都回到預設：篩選全部、販售數量 1
const sellQty: Record<string, number> = {}
export function resetPanelState(): void {
  for (const key of ['oven', 'shop'] as const) {
    filters[key] = 'all'
    starFilters[key].clear()
  }
  guideFilter = 'all'
  for (const k of Object.keys(sellQty)) delete sellQty[k]
}

export function setSellQty(key: string, n: number): void {
  sellQty[key] = Math.max(1, n)
}

// 數量輸入：可直接打數字，＋－長按連續加減（行為在 island.ts）；max 為可選的上限
function qtyControl(key: string, max: number): string {
  const qty = Math.min(sellQty[key] ?? 1, Math.max(1, max))
  sellQty[key] = qty
  return `<span class="qty" role="group" aria-label="數量">
    <button type="button" class="btn qty-btn" data-step="-1" aria-label="減少">−</button>
    <input class="qty-input" type="number" inputmode="numeric" min="1" max="${Math.max(1, max)}" value="${qty}" data-qty="${key}" aria-label="數量">
    <button type="button" class="btn qty-btn" data-step="1" aria-label="增加">＋</button></span>`
}

// 跟著數量變動的購買按鈕：data-unit 單價、data-currency 幣別，island.ts 會就地更新文字與 data-count
function buyButton(s: GameState, attr: string, value: string, unit: number, currency: 'coins' | 'gems', qty: number): string {
  const cost = unit * qty
  const poor = s[currency] < cost
  const word = currency === 'coins' ? '金幣' : '粉鑽'
  return `<button type="button" class="btn" data-${attr}="${value}" data-count="${qty}" data-follow-qty data-unit="${unit}" data-currency="${currency}"${poor ? ' disabled' : ''}>${poor ? `${word}不足` : `買（${cost} ${word}）`}</button>`
}

export function setFilter(panel: string, value: string): void {
  if (panel === 'guide') {
    guideFilter = value
    return
  }
  if (!(panel in filters)) return
  const key = panel as 'oven' | 'shop'
  if (value.startsWith('star')) {
    const n = Number(value.slice(4))
    if (!starFilters[key].delete(n)) starFilters[key].add(n)
  } else filters[key] = value as Filter
}

function filterBar(panel: 'oven' | 'shop', readyLabel: string): string {
  const options: [Filter, string][] = [['all', '全部'], ['bread', '麵包'], ['cake', '蛋糕'], ['ready', readyLabel]]
  const chips = options.map(
    ([v, label]) => `<button type="button" class="chip" data-filter="${v}" data-panel="${panel}" aria-pressed="${filters[panel] === v}">${label}</button>`,
  )
  const starChips = [0, 1, 2, 3, 4, 5].map(
    (n) => `<button type="button" class="chip chip-star" data-filter="star${n}" data-panel="${panel}" aria-pressed="${starFilters[panel].has(n)}">${n}星</button>`,
  )
  return `<div class="filters-box"><div class="filters" role="group" aria-label="分類">${chips.join('')}</div><div class="filters" role="group" aria-label="星級（可複選）">${starChips.join('')}</div></div>`
}

function matches(s: GameState, panel: 'oven' | 'shop', r: Recipe, ready: boolean): boolean {
  const f = filters[panel]
  const sf = starFilters[panel]
  return (f === 'all' || (f === 'ready' ? ready : r.type === f)) && (sf.size === 0 || sf.has(masteryStars(s, r.id)))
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

// 傳入 s 時，數量不足的材料用紅字標示
function recipeMaterials(materials: Partial<Record<MaterialId, number>>, s?: GameState): string {
  return (Object.entries(materials) as [MaterialId, number][])
    .map(([id, n]) => {
      const text = `${MATERIALS[id].name} ×${n}`
      return s && s.materials[id] < n ? `<span class="lack">${text}</span>` : text
    })
    .join('、')
}

// 每款遊戲都有一般與困難兩種玩法，花費相同
function playButton(s: GameState, g: MiniGame): string {
  const off = s.coins < g.cost ? ' disabled' : ''
  return `<span class="sell-actions"><button type="button" class="btn" data-game="${g.id}"${off}>一般</button><button type="button" class="btn" data-game="${g.id}" data-challenge="1"${off}>困難</button></span>`
}

function gameList(s: GameState, games: readonly MiniGame[], note: string): string {
  return cards(
    games.map((g) => {
      const locked = s.level < g.unlockLevel
      const detail = `花費 ${g.cost} 金幣<br>取得${MATERIALS[g.material].name}`
      if (locked) return card(GAME_ICONS[g.id], g.name, detail, `Lv.${g.unlockLevel} 解鎖`, true)
      return card(GAME_ICONS[g.id], g.name, detail, MINIGAME_MODULES[g.id] ? playButton(s, g) : '即將開放')
    }),
    `${note}<br>困難模式限時，完成度要 ${CHALLENGE.minScore}% 以上才算成功，成功有機會掉落粉鑽或魔法材料。`,
  )
}

export function workshopPanel(s: GameState): string {
  const games = Object.values(MINIGAMES).filter((g) => g.island === 'home')
  return gameList(s, games, '在這裡收集麵團和麵粉；其他材料要搭船到別的島。')
}

const gamesFor = (id: MaterialId) => Object.values(MINIGAMES).filter((g) => g.material === id)

const islandOf = (id: MaterialId) => ISLANDS[gamesFor(id)[0].island]

// 材料的來源：魔法材料在粉鑽商店，其餘是島嶼名稱
const sourceOf = (id: MaterialId) => (MATERIALS[id].magic ? '粉鑽商店或困難遊戲掉落' : islandOf(id).name)

// 材料去哪找：每種材料的島嶼與小遊戲，可直接搭船過去
function guideBar(): string {
  const options: [string, string][] = [['all', '全部'], ...Object.values(ISLANDS).map((i): [string, string] => [i.id, i.name]), ['magic', '魔法']]
  const chips = options.map(
    ([v, label]) => `<button type="button" class="chip" data-filter="${v}" data-panel="guide" aria-pressed="${guideFilter === v}">${label}</button>`,
  )
  return `<div class="filters-box"><div class="filters filters-wrap" role="group" aria-label="島嶼">${chips.join('')}</div></div>`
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
      const detail = recipeMaterials(r.materials, s)
      return card(RECIPE_ICONS[r.id], r.name, detail, bakeButton(s, r.id), false, starColumn(s, r.id))
    })
  const body = rows.length ? cards(rows, '用材料在火山烤爐烘焙成品，控溫成功可以多烤一些。') : '<p>這個分類現在沒有可烘焙的麵包。</p>'
  return `${filterBar('oven', '材料夠')}${body}${FOOT_MARK}<button type="button" class="btn btn-block" data-stock="1">看庫存</button>`
}

// 販售數量：預設 1，可用 − ＋ 調整；賣光＝全部庫存
function sellButtons(id: RecipeId, stock: number): string {
  const off = stock > 0 ? '' : ' disabled'
  const qty = Math.min(sellQty[id] ?? 1, Math.max(1, stock))
  return `<span class="sell-actions">${qtyControl(id, stock)}
    <button type="button" class="btn" data-sell="${id}" data-count="${qty}" data-follow-qty${off}>賣出</button><button type="button" class="btn" data-sell="${id}" data-count="${stock}"${off}>賣光</button></span>`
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

// 材料雜貨鋪：花金幣買材料（需先解鎖該材料所在的島）
export function decorPanel(s: GameState): string {
  const rows = (Object.keys(MATERIAL_SHOP_PRICES) as MaterialId[]).map((id) => {
    const price = MATERIAL_SHOP_PRICES[id]!
    const island = islandOf(id)
    const detail = `單價 ${price} 金幣・庫存 ${s.materials[id]}`
    if (s.level < island.unlockLevel) return card(MATERIAL_ICONS[id], MATERIALS[id].name, detail, `Lv.${island.unlockLevel} 解鎖`, true)
    const max = Math.max(1, Math.floor(s.coins / price))
    const qty = Math.min(sellQty[`buy:${id}`] ?? 1, max)
    return card(MATERIAL_ICONS[id], MATERIALS[id].name, detail, `<span class="sell-actions">${qtyControl(`buy:${id}`, max)}${buyButton(s, 'buy', id, price, 'coins', qty)}</span>`)
  })
  return cards(rows, '用金幣直接買材料，比玩小遊戲貴一些；魔法材料要到粉鑽商店。')
}

// 粉鑽商店：魔法材料禮包、稀有裝飾、永久加成
export function gemShopPanel(s: GameState): string {
  const gemButton = (attr: string, value: string, gems: number, done = '') => {
    if (done) return `<span class="tag">${done}</span>`
    const poor = s.gems < gems
    return `<button type="button" class="btn" data-${attr}="${value}"${poor ? ' disabled' : ''}>${poor ? '粉鑽不足' : `${gems} 粉鑽`}</button>`
  }
  const packs = MATERIAL_PACKS.map((p) => {
    const key = `pack:${p.material}`
    const max = Math.max(1, Math.floor(s.gems / p.gems))
    const qty = Math.min(sellQty[key] ?? 1, max)
    const side = `<span class="sell-actions">${qtyControl(key, max)}${buyButton(s, 'pack', p.material, p.gems, 'gems', qty)}</span>`
    return card(MATERIAL_ICONS[p.material], `${MATERIALS[p.material].name} ×${p.amount}`, `每份 ×${p.amount}・庫存 ${s.materials[p.material]}`, side)
  })
  const perks = Object.values(PERKS).map((p) => card(PERK_ICONS[p.id], p.name, `${p.intro}<br>永久加成`, gemButton('perk', p.id, p.gems, s.perks.includes(p.id) ? '已擁有' : '')))
  return `<p>目前有 ${s.gems} 粉鑽。粉鑽只能靠升級里程碑取得，慢慢存、挑想要的買。</p><h3>魔法材料</h3>${cards(packs)}<h3>永久加成</h3>${cards(perks)}`
}

const WHEEL_TOTAL = WHEEL.slots.reduce((sum, x) => sum + x.weight, 0)

// 轉盤格子的圖示：金幣、粉鑽或該材料的樣子
const COIN_ICON = '<svg class="icon" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="32" r="24" fill="#f7c873"/><circle cx="32" cy="32" r="15" fill="#ffe27a"/><path d="M32 22v20M26 27q6-5 12 0M26 37q6 5 12 0" fill="none" stroke-width="2.5"/></g></svg>'
const GEM_ICON = '<svg class="icon" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M18 10h28l12 15L32 58 6 25Z" fill="#f6a5c0"/><path d="M6 25h52M24 25l8 33 8-33M18 10l6 15 8-15 8 15 6-15" fill="none" stroke-width="2.5"/></g></svg>'
function rewardIcon(r: Reward): string {
  if (r.material) return MATERIAL_ICONS[r.material]
  return r.gems ? GEM_ICON : COIN_ICON
}

function rewardText(r: Reward): string {
  const parts: string[] = []
  if (r.coins) parts.push(`金幣 ${r.coins}`)
  if (r.gems) parts.push(`粉鑽 ${r.gems}`)
  if (r.material) parts.push(`${MATERIALS[r.material].name} ×${r.amount ?? 1}`)
  return parts.join('、')
}

// 每日登入獎勵：七天一輪，領取按鈕固定在底部
export function dailyPanel(s: GameState): string {
  const today = dateKey()
  const claimable = canClaimDaily(s, today)
  const day = claimable ? nextStreak(s, today) : s.streak
  const slot = (day - 1) % DAILY_REWARDS.length
  const rows = DAILY_REWARDS.map((r, i) => {
    const done = i < slot || (i === slot && !claimable)
    const tag = done ? '已領取' : i === slot ? '今天' : '尚未到'
    return card('<svg class="icon" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="18" fill="#f7c873" stroke="#5a3418" stroke-width="3"/><text x="24" y="31" text-anchor="middle" font-size="20" font-weight="700" fill="#5a3418">' + (i + 1) + '</text></svg>', `第 ${i + 1} 天`, rewardText(r), tag, done)
  })
  const button = claimable
    ? `<button type="button" class="btn btn-block" data-extra="daily">領取今天的獎勵</button>`
    : `<button type="button" class="btn btn-block" disabled>今天已領取，明天再來</button>`
  return `${cards(rows, `連續登入 ${s.streak} 天。每天登入領獎勵，中斷就從第 1 天重算。`)}${FOOT_MARK}${button}`
}

// 幸運轉盤：每天第一次免費
// 轉盤目前角度：面板重繪時沿用，轉完才不會跳回去
let wheelAngle = 0
export function getWheelAngle(): number {
  return wheelAngle
}
export function setWheelAngle(deg: number): void {
  wheelAngle = deg
}

const WHEEL_COLORS = ['#f7c873', '#bfe3a8', '#f0a95b', '#fff3dc', '#f6a5c0', '#cfe6f7', '#e87d5a']

// 真轉盤：每格平分，圖示放在格子中央，上方有指針
function wheelArt(): string {
  const n = WHEEL.slots.length
  const slice = 360 / n
  const stops = WHEEL.slots.map((_, i) => `${WHEEL_COLORS[i % WHEEL_COLORS.length]} ${i * slice}deg ${(i + 1) * slice}deg`).join(',')
  const icons = WHEEL.slots.map((x, i) => `<span class="wheel-icon" style="--a:${(i + 0.5) * slice}deg">${rewardIcon(x.reward)}</span>`).join('')
  return `<div class="wheel-wrap" aria-hidden="true"><div class="wheel-pointer"></div><div class="wheel" data-id="wheel" style="--slice:${slice}deg;background:conic-gradient(${stops});transform:rotate(${wheelAngle}deg)">${icons}</div><div class="wheel-hub"></div></div>`
}

export function wheelPanel(s: GameState): string {
  const free = isFreeSpin(s, dateKey())
  const rows = WHEEL.slots.map((x) => card(rewardIcon(x.reward), x.label, `機率 ${Math.round((x.weight / WHEEL_TOTAL) * 100)}%`, rewardText(x.reward)))
  const poor = !free && s.coins < WHEEL.cost
  const button = `<button type="button" class="btn btn-block" data-extra="wheel"${poor ? ' disabled' : ''}>${free ? '免費轉一次' : poor ? '金幣不足' : `花 ${WHEEL.cost} 金幣再轉一次`}</button>`
  return `${wheelArt()}${cards(rows, '每天第一次免費，之後每次要花金幣。可能轉到金幣、材料，運氣好還有粉鑽！')}${FOOT_MARK}${button}`
}

// 熟練度總覽：所有已解鎖麵包的星數與升星進度
export function masteryPanel(s: GameState): string {
  const list = Object.values(RECIPES).filter((r) => isRecipeUnlocked(s, r.id))
  const total = list.reduce((sum, r) => sum + masteryStars(s, r.id), 0)
  const rows = list.map((r) => {
    const left = bakesToNextStar(s, r.id)
    const detail = `累計烘焙 ${s.baked[r.id]} 個<br>${left === null ? '已滿星' : `再烤 ${left} 個升星`}<br>目前售價 ${unitPrice(s, r.id)} 金幣`
    return card(RECIPE_ICONS[r.id], r.name, detail, `${masteryStars(s, r.id)}／5 星`, false, starColumn(s, r.id))
  })
  return cards(rows, `熟練度總星數 ${total}／${list.length * 5}。同一種麵包烤越多，星星越多、賣得越貴。`)
}
