import { MATERIAL_SHOP_PRICES } from '../data/materialShop'
import { DECORATIONS, type DecorationId } from '../data/decorations'
import { MAGIC_OVEN_EXTRA, MATERIAL_PACKS, PERKS, SWEET_SIGN_BONUS, type PerkId } from '../data/gemShop'
import { ISLANDS, type IslandId } from '../data/islands'
import { LEVEL_EXP, LEVEL_GEMS, MAX_LEVEL } from '../data/levels'
import { MATERIALS, type MaterialId } from '../data/materials'
import { MASTERY } from '../data/mastery'
import { NPCS, type NpcId } from '../data/npcs'
import { ORDER_PARAMS, type Order } from '../data/orders'
import { BAKING_PARAMS, CHALLENGE, HARD_DROPS, MINIGAMES, SUCCESS_MULTIPLIER, type MiniGameId } from '../data/minigames'
import { RECIPES, type RecipeId } from '../data/recipes'
import type { GameState } from './state'

export function addCoins(s: GameState, n: number): GameState {
  return { ...s, coins: s.coins + n }
}

export function addMaterial(s: GameState, id: MaterialId, n: number): GameState {
  return { ...s, materials: { ...s.materials, [id]: s.materials[id] + n } }
}

export function addExp(s: GameState, n: number): GameState {
  const exp = s.exp + n
  let level = s.level
  while (level < MAX_LEVEL && exp >= LEVEL_EXP[level]) level++
  return claimLevelRewards({ ...s, exp, level })
}

// 補發尚未領過的里程碑粉鑽，重複呼叫不會重發
export function claimLevelRewards(s: GameState): GameState {
  if (s.rewardedLevel >= s.level) return s
  let gems = s.gems
  for (let level = s.rewardedLevel + 1; level <= s.level; level++) gems += LEVEL_GEMS[level] ?? 0
  return { ...s, gems, rewardedLevel: s.level }
}

// (from, to] 等級區間內新解鎖的小遊戲、配方、島嶼與裝飾名稱
export function unlockedBetween(from: number, to: number): string[] {
  return [...Object.values(MINIGAMES), ...Object.values(RECIPES), ...Object.values(ISLANDS), ...Object.values(DECORATIONS)]
    .filter((item) => item.unlockLevel > from && item.unlockLevel <= to)
    .map((item) => item.name)
}

// 搭船：未解鎖或已在該島時回傳 null
export function travel(s: GameState, id: IslandId): GameState | null {
  if (s.island === id || s.level < ISLANDS[id].unlockLevel) return null
  return { ...s, island: id }
}

// 買裝飾：未解鎖、金幣不足或已擁有時回傳 null
export function buyDecoration(s: GameState, id: DecorationId): GameState | null {
  const { unlockLevel, price, gems = 0 } = DECORATIONS[id]
  if (s.decorations.includes(id) || s.level < unlockLevel || s.coins < price || s.gems < gems) return null
  return addCoins({ ...s, gems: s.gems - gems, decorations: [...s.decorations, id] }, -price)
}

// 粉鑽買魔法材料禮包：粉鑽不足回傳 null
export function buyPack(s: GameState, material: MaterialId): GameState | null {
  const pack = MATERIAL_PACKS.find((p) => p.material === material)
  if (!pack || s.gems < pack.gems) return null
  return addMaterial({ ...s, gems: s.gems - pack.gems }, material, pack.amount)
}

// 粉鑽買永久加成：已擁有或粉鑽不足回傳 null
export function buyPerk(s: GameState, id: PerkId): GameState | null {
  if (s.perks.includes(id) || s.gems < PERKS[id].gems) return null
  return { ...s, gems: s.gems - PERKS[id].gems, perks: [...s.perks, id] }
}

// 材料雜貨鋪：金幣不足或該材料不賣回傳 null
export function buyMaterial(s: GameState, id: MaterialId, count: number): GameState | null {
  const price = MATERIAL_SHOP_PRICES[id]
  if (!price || count < 1 || s.coins < price * count) return null
  return addMaterial(addCoins(s, -price * count), id, count)
}

export function gameCost(id: MiniGameId, challenge = false): number {
  const game = MINIGAMES[id]
  return challenge && !game.hard ? game.cost * CHALLENGE.costMultiplier : game.cost
}

export function startMiniGame(s: GameState, id: MiniGameId, challenge = false): GameState | null {
  const game = MINIGAMES[id]
  const cost = gameCost(id, challenge)
  if (s.level < game.unlockLevel || s.coins < cost) return null
  return addCoins(s, -cost)
}

const MAGIC_IDS = (Object.keys(MATERIALS) as MaterialId[]).filter((id) => MATERIALS[id].magic)

// rand 可注入以便測試；困難遊戲成功時才有機率掉落粉鑽與魔法材料
export function finishMiniGame(s: GameState, id: MiniGameId, success: boolean, rand: () => number = Math.random, challenge = false): GameState {
  const game = MINIGAMES[id]
  const amount = success ? Math.floor(game.baseAmount * SUCCESS_MULTIPLIER) : game.baseAmount
  let next = addMaterial(s, game.material, amount)
  if (success && (game.hard || challenge)) {
    if (rand() < HARD_DROPS.gemChance) next = { ...next, gems: next.gems + HARD_DROPS.gems }
    if (rand() < HARD_DROPS.magicChance && MAGIC_IDS.length) next = addMaterial(next, MAGIC_IDS[Math.floor(rand() * MAGIC_IDS.length)], HARD_DROPS.magicAmount)
  }
  return addExp(next, success ? game.expSuccess : game.expFail)
}

export function isRecipeUnlocked(s: GameState, recipeId: RecipeId): boolean {
  return s.level >= RECIPES[recipeId].unlockLevel
}

function recipeCosts(recipeId: RecipeId): [MaterialId, number][] {
  return Object.entries(RECIPES[recipeId].materials) as [MaterialId, number][]
}

export function canCraft(s: GameState, recipeId: RecipeId): boolean {
  return isRecipeUnlocked(s, recipeId) && recipeCosts(recipeId).every(([id, n]) => s.materials[id] >= n)
}

// 開爐：消耗材料
export function startBaking(s: GameState, recipeId: RecipeId): GameState | null {
  if (!canCraft(s, recipeId)) return null
  return recipeCosts(recipeId).reduce((acc, [id, n]) => addMaterial(acc, id, -n), s)
}

// 出爐：發放成品與經驗，失敗仍有基本產量
export function finishBaking(s: GameState, recipeId: RecipeId, success: boolean): GameState {
  const { baseYield, expSuccess, expFail } = BAKING_PARAMS
  const amount = (success ? Math.floor(baseYield * SUCCESS_MULTIPLIER) : baseYield) + (s.perks.includes('magicOven') ? MAGIC_OVEN_EXTRA : 0)
  const baked = {
    ...s,
    products: { ...s.products, [recipeId]: s.products[recipeId] + amount },
    baked: { ...s.baked, [recipeId]: s.baked[recipeId] + amount },
  }
  return addExp(baked, success ? expSuccess : expFail)
}

// 熟練度星數（0～5）
export function masteryStars(s: GameState, id: RecipeId): number {
  return MASTERY.thresholds.filter((n) => s.baked[id] >= n).length
}

// 含熟練度加成的單價
export function priceAtStars(id: RecipeId, stars: number): number {
  return Math.round(RECIPES[id].price * (1 + MASTERY.bonusPerStar * stars))
}

export function unitPrice(s: GameState, id: RecipeId): number {
  const base = priceAtStars(id, masteryStars(s, id))
  return s.perks.includes('sweetSign') ? Math.round(base * (1 + SWEET_SIGN_BONUS)) : base
}

// 距離下一顆星還差幾次烘焙；已滿星回傳 null
export function bakesToNextStar(s: GameState, id: RecipeId): number | null {
  const next = MASTERY.thresholds[masteryStars(s, id)]
  return next === undefined ? null : next - s.baked[id]
}

export function sell(s: GameState, recipeId: RecipeId, count: number): GameState | null {
  if (count <= 0 || s.products[recipeId] < count) return null
  const sold = { ...s, products: { ...s.products, [recipeId]: s.products[recipeId] - count } }
  return addCoins(sold, unitPrice(s, recipeId) * count)
}

const RECIPE_IDS = Object.keys(RECIPES) as RecipeId[]

// 全部庫存可賣得的金幣
export function stockValue(s: GameState): number {
  return RECIPE_IDS.reduce((sum, id) => sum + unitPrice(s, id) * s.products[id], 0)
}

export function sellAll(s: GameState): GameState {
  return RECIPE_IDS.reduce((acc, id) => sell(acc, id, acc.products[id]) ?? acc, s)
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length)]
}

// 魔法麵包的材料只能用粉鑽買，不列入訂單
const isMagicRecipe = (id: RecipeId) => (Object.keys(RECIPES[id].materials) as MaterialId[]).some((m) => MATERIALS[m].magic)

// 只點已解鎖的麵包，同一時間每位客人只貼一張
function makeOrder(s: GameState, others: readonly Order[], random: () => number): Order {
  const npcs = (Object.keys(NPCS) as NpcId[]).filter((id) => others.every((o) => o.npc !== id))
  return {
    npc: pick(npcs, random),
    recipe: pick(RECIPE_IDS.filter((id) => isRecipeUnlocked(s, id) && !isMagicRecipe(id)), random),
    count: 1 + Math.floor(random() * ORDER_PARAMS.maxCount),
  }
}

// 補滿訂單板
export function fillOrders(s: GameState, random: () => number = Math.random): GameState {
  if (s.orders.length >= ORDER_PARAMS.slots) return s
  const orders = [...s.orders]
  while (orders.length < ORDER_PARAMS.slots) orders.push(makeOrder(s, orders, random))
  return { ...s, orders }
}

export function orderReward(s: GameState, { recipe, count }: Order): { coins: number; exp: number } {
  return {
    coins: Math.ceil(unitPrice(s, recipe) * count * ORDER_PARAMS.rewardRate),
    exp: ORDER_PARAMS.expPerItem * count,
  }
}

// 交付訂單：扣成品、發獎勵，原位置換一張新訂單；庫存不足回傳 null
export function deliverOrder(s: GameState, index: number, random: () => number = Math.random): GameState | null {
  const order = s.orders[index]
  if (!order || s.products[order.recipe] < order.count) return null
  const { coins, exp } = orderReward(s, order)
  const products = { ...s.products, [order.recipe]: s.products[order.recipe] - order.count }
  // 先升級再出新單，剛解鎖的麵包馬上可能被點到
  const paid = addExp(addCoins({ ...s, products }, coins), exp)
  const next = makeOrder(paid, paid.orders.filter((_, i) => i !== index), random)
  return { ...paid, orders: paid.orders.map((o, i) => (i === index ? next : o)) }
}
