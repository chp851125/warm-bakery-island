import { MAX_LEVEL } from '../data/levels'
import { MATERIALS, type MaterialId } from '../data/materials'
import { RECIPES, type RecipeId } from '../data/recipes'
import { claimLevelRewards } from './economy'

export interface GameState {
  coins: number
  gems: number
  level: number
  exp: number
  rewardedLevel: number // 已領過里程碑粉鑽的最高等級
  materials: Record<MaterialId, number>
  products: Record<RecipeId, number> // 已烘焙、尚未賣出的成品庫存
}

function zeroRecord<K extends string>(source: Record<K, unknown>): Record<K, number> {
  return Object.fromEntries(Object.keys(source).map((key) => [key, 0])) as Record<K, number>
}

export function createDefaultState(): GameState {
  return {
    coins: 100,
    gems: 0,
    level: 1,
    exp: 0,
    rewardedLevel: 1,
    materials: zeroRecord(MATERIALS),
    products: zeroRecord(RECIPES),
  }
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

export function normalizeState(raw: unknown): GameState {
  const base = createDefaultState()
  if (!isObject(raw)) return base
  // 舊存檔沒有 rewardedLevel，讀取時補發已達成的里程碑
  return claimLevelRewards({
    coins: toCount(raw.coins, base.coins),
    gems: toCount(raw.gems, base.gems),
    level: Math.min(MAX_LEVEL, Math.max(1, toCount(raw.level, base.level))),
    exp: toCount(raw.exp, base.exp),
    rewardedLevel: Math.max(1, toCount(raw.rewardedLevel, base.rewardedLevel)),
    materials: normalizeRecord(raw.materials, base.materials),
    products: normalizeRecord(raw.products, base.products),
  })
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
