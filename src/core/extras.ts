import { DAILY_REWARDS, WHEEL, type Reward } from '../data/extras'
import { addCoins, addMaterial } from './economy'
import type { GameState } from './state'

// 本地日期 YYYY-MM-DD
export function dateKey(d: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function yesterdayKey(today: string): string {
  const [y, m, d] = today.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d - 1))
}

function applyReward(s: GameState, r: Reward): GameState {
  let next = addCoins(s, r.coins ?? 0)
  if (r.gems) next = { ...next, gems: next.gems + r.gems }
  if (r.material) next = addMaterial(next, r.material, r.amount ?? 1)
  return next
}

export function canClaimDaily(s: GameState, today: string): boolean {
  return s.dailyDate !== today
}

// 領取後的連續天數（中斷就從第 1 天重算）
export function nextStreak(s: GameState, today: string): number {
  return s.dailyDate === yesterdayKey(today) ? s.streak + 1 : 1
}

export function dailyRewardFor(streak: number): Reward {
  return DAILY_REWARDS[(streak - 1) % DAILY_REWARDS.length]
}

export function claimDaily(s: GameState, today: string): GameState | null {
  if (!canClaimDaily(s, today)) return null
  const streak = nextStreak(s, today)
  return applyReward({ ...s, dailyDate: today, streak }, dailyRewardFor(streak))
}

export function isFreeSpin(s: GameState, today: string): boolean {
  return s.wheelDate !== today
}

// 轉轉盤：免費次數用完後要付金幣，金幣不足回傳 null
export function spinWheel(s: GameState, today: string, rand: () => number = Math.random): { state: GameState; label: string; index: number } | null {
  const free = isFreeSpin(s, today)
  if (!free && s.coins < WHEEL.cost) return null
  const total = WHEEL.slots.reduce((sum, slot) => sum + slot.weight, 0)
  let pick = rand() * total
  const found = WHEEL.slots.findIndex((x) => (pick -= x.weight) < 0)
  const index = found < 0 ? 0 : found
  const slot = WHEEL.slots[index]
  const paid = free ? { ...s, wheelDate: today } : addCoins(s, -WHEEL.cost)
  return { state: applyReward(paid, slot.reward), label: slot.label, index }
}
