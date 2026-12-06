import { PERKS, type PerkId } from '../data/gemShop'
import { DECORATIONS, type DecorationId } from '../data/decorations'
import { ISLANDS, type IslandId } from '../data/islands'
import { MAX_LEVEL } from '../data/levels'
import { MATERIALS, type MaterialId } from '../data/materials'
import { NPCS } from '../data/npcs'
import { ORDER_PARAMS, type Order } from '../data/orders'
import { RECIPES, type RecipeId } from '../data/recipes'
import { addExp, fillOrders } from './economy'

export interface GameState {
  coins: number
  gems: number
  level: number
  exp: number
  rewardedLevel: number // 已領過里程碑粉鑽的最高等級
  materials: Record<MaterialId, number>
  products: Record<RecipeId, number> // 已烘焙、尚未賣出的成品庫存
  island: IslandId // 目前所在的島
  orders: Order[] // 訂單板上的客人訂單
  baked: Record<RecipeId, number> // 圖鑑：各麵包累計烘焙數量
  decorations: DecorationId[] // 已買下並擺在主島的裝飾
  perks: PerkId[] // 粉鑽商店買下的永久加成
  dailyDate: string // 最近一次領每日獎勵的日期（YYYY-MM-DD）
  streak: number // 連續登入天數
  wheelDate: string // 最近一次用掉每日免費轉盤的日期
  sound: boolean // 音效開關
}

function zeroRecord<K extends string>(source: Record<K, unknown>): Record<K, number> {
  return Object.fromEntries(Object.keys(source).map((key) => [key, 0])) as Record<K, number>
}

export function createDefaultState(): GameState {
  return fillOrders({
    coins: 100,
    gems: 0,
    level: 1,
    exp: 0,
    rewardedLevel: 1,
    materials: zeroRecord(MATERIALS),
    products: zeroRecord(RECIPES),
    island: 'home',
    orders: [],
    baked: zeroRecord(RECIPES),
    decorations: [],
    perks: [],
    dailyDate: '',
    streak: 0,
    wheelDate: '',
    sound: true,
  })
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function toCount(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback
}

function normalizeRecord<K extends string>(raw: unknown, defaults: Record<K, number>): Record<K, number> {
  const source = isObject(raw) ? raw : {}
  const result = { ...defaults }
  for (const key of Object.keys(defaults) as K[]) result[key] = toCount(source[key], defaults[key])
  return result
}

// 不認得或尚未解鎖的島一律回主島
function toIsland(value: unknown, level: number): IslandId {
  const island = Object.values(ISLANDS).find((i) => i.id === value)
  return island && level >= island.unlockLevel ? island.id : 'home'
}

// 丟掉不認得、尚未解鎖或客人重複的訂單，缺的稍後補滿
function toOrders(value: unknown, level: number): Order[] {
  const orders: Order[] = []
  for (const raw of Array.isArray(value) ? value : []) {
    if (!isObject(raw) || orders.length >= ORDER_PARAMS.slots) continue
    const npc = Object.values(NPCS).find((n) => n.id === raw.npc)
    const recipe = Object.values(RECIPES).find((r) => r.id === raw.recipe)
    const count = toCount(raw.count, 0)
    if (!npc || !recipe || level < recipe.unlockLevel || count < 1 || count > ORDER_PARAMS.maxCount) continue
    if (orders.some((o) => o.npc === npc.id)) continue
    orders.push({ npc: npc.id, recipe: recipe.id, count })
  }
  return orders
}

// 舊存檔沒有圖鑑紀錄，手上的庫存視為烤過
function toBaked(value: unknown, products: Record<RecipeId, number>): Record<RecipeId, number> {
  const baked = normalizeRecord(value, zeroRecord(RECIPES))
  for (const id of Object.keys(baked) as RecipeId[]) baked[id] = Math.max(baked[id], products[id])
  return baked
}

function toDecorations(value: unknown): DecorationId[] {
  const list: unknown[] = Array.isArray(value) ? value : []
  return Object.values(DECORATIONS).map((d) => d.id).filter((id) => list.includes(id))
}

function toPerks(value: unknown): PerkId[] {
  const list: unknown[] = Array.isArray(value) ? value : []
  return Object.values(PERKS).map((p) => p.id).filter((id) => list.includes(id))
}

function toDate(value: unknown): string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : ''
}

export function normalizeState(raw: unknown): GameState {
  const base = createDefaultState()
  if (!isObject(raw)) return base
  const level = Math.min(MAX_LEVEL, Math.max(1, toCount(raw.level, base.level)))
  const products = normalizeRecord(raw.products, base.products)
  // 依累積經驗補升等級（等級上限提高時舊存檔直接升上去），並補發尚未領過的里程碑
  return fillOrders(addExp({
    coins: toCount(raw.coins, base.coins),
    gems: toCount(raw.gems, base.gems),
    level,
    exp: toCount(raw.exp, base.exp),
    rewardedLevel: Math.max(1, toCount(raw.rewardedLevel, base.rewardedLevel)),
    materials: normalizeRecord(raw.materials, base.materials),
    products,
    island: toIsland(raw.island, level),
    orders: toOrders(raw.orders, level),
    baked: toBaked(raw.baked, products),
    decorations: toDecorations(raw.decorations),
    perks: toPerks(raw.perks),
    dailyDate: toDate(raw.dailyDate),
    streak: toCount(raw.streak, 0),
    wheelDate: toDate(raw.wheelDate),
    sound: typeof raw.sound === 'boolean' ? raw.sound : true,
  }, 0))
}

type Listener = (state: GameState) => void

let state = createDefaultState()
const listeners = new Set<Listener>()

export function getState(): GameState {
  return state
}

export function replaceState(next: GameState): void {
  state = next
  listeners.forEach((fn) => fn(state))
}

export function setState(updater: (s: GameState) => GameState): void {
  replaceState(updater(state))
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
