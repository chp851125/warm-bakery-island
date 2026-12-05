import { ISLANDS, type IslandId } from '../data/islands'
import { LEVEL_EXP, LEVEL_GEMS, MAX_LEVEL } from '../data/levels'
import type { MaterialId } from '../data/materials'
import { BAKING_PARAMS, MINIGAMES, SUCCESS_MULTIPLIER, type MiniGameId } from '../data/minigames'
import { RECIPES, type RecipeId } from '../data/recipes'
import { OFFLINE_PARAMS } from '../data/shop'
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

// (from, to] 等級區間內新解鎖的小遊戲、配方與島嶼名稱
export function unlockedBetween(from: number, to: number): string[] {
  return [...Object.values(MINIGAMES), ...Object.values(RECIPES), ...Object.values(ISLANDS)]
    .filter((item) => item.unlockLevel > from && item.unlockLevel <= to)
    .map((item) => item.name)
}

// 搭船：未解鎖或已在該島時回傳 null
export function travel(s: GameState, id: IslandId): GameState | null {
  if (s.island === id || s.level < ISLANDS[id].unlockLevel) return null
  return { ...s, island: id }
}

export function startMiniGame(s: GameState, id: MiniGameId): GameState | null {
  const game = MINIGAMES[id]
  if (s.level < game.unlockLevel || s.coins < game.cost) return null
  return addCoins(s, -game.cost)
}

export function finishMiniGame(s: GameState, id: MiniGameId, success: boolean): GameState {
  const game = MINIGAMES[id]
  const amount = success ? Math.floor(game.baseAmount * SUCCESS_MULTIPLIER) : game.baseAmount
  return addExp(addMaterial(s, game.material, amount), success ? game.expSuccess : game.expFail)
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
  const amount = success ? Math.floor(baseYield * SUCCESS_MULTIPLIER) : baseYield
  const baked = { ...s, products: { ...s.products, [recipeId]: s.products[recipeId] + amount } }
  return addExp(baked, success ? expSuccess : expFail)
}

export function sell(s: GameState, recipeId: RecipeId, count: number): GameState | null {
  if (count <= 0 || s.products[recipeId] < count) return null
  const sold = { ...s, products: { ...s.products, [recipeId]: s.products[recipeId] - count } }
  return addCoins(sold, RECIPES[recipeId].price * count)
}

const RECIPE_IDS = Object.keys(RECIPES) as RecipeId[]

// 全部庫存可賣得的金幣
export function stockValue(s: GameState): number {
  return RECIPE_IDS.reduce((sum, id) => sum + RECIPES[id].price * s.products[id], 0)
}

export function sellAll(s: GameState): GameState {
  return RECIPE_IDS.reduce((acc, id) => sell(acc, id, acc.products[id]) ?? acc, s)
}

// 離線自動販售：依離開時間賣出庫存，依配方清單順序先賣，時間有上限
export function sellOffline(s: GameState, elapsedMs: number): { state: GameState; sold: number; coins: number } {
  const { saleIntervalMs, maxMs } = OFFLINE_PARAMS
  const quota = Math.floor(Math.min(maxMs, Math.max(0, elapsedMs)) / saleIntervalMs)
  let state = s
  let sold = 0
  for (const id of RECIPE_IDS) {
    const count = Math.min(quota - sold, state.products[id])
    state = sell(state, id, count) ?? state
    sold += count
  }
  return { state, sold, coins: state.coins - s.coins }
}
