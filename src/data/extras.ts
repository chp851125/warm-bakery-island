import type { MaterialId } from './materials'

export interface Reward {
  coins?: number
  gems?: number
  material?: MaterialId
  amount?: number // 材料數量
}

// 每日登入獎勵：連續登入第 1～7 天，第 7 天後從頭循環；中斷則重算
export const DAILY_REWARDS: readonly Reward[] = [
  { coins: 50 },
  { coins: 80 },
  { material: 'dough', amount: 3 },
  { coins: 120 },
  { material: 'flour', amount: 3 },
  { coins: 200 },
  { gems: 2, coins: 150 },
]

// 幸運轉盤：每天第一次免費，之後每次花金幣；weight 越大越容易轉到
export const WHEEL = {
  cost: 40,
  slots: [
    { label: '金幣 30', weight: 30, reward: { coins: 30 } },
    { label: '金幣 80', weight: 20, reward: { coins: 80 } },
    { label: '金幣 200', weight: 8, reward: { coins: 200 } },
    { label: '麵團 ×2', weight: 18, reward: { material: 'dough', amount: 2 } },
    { label: '麵粉 ×2', weight: 18, reward: { material: 'flour', amount: 2 } },
    { label: '星光粉 ×1', weight: 4, reward: { material: 'stardust', amount: 1 } },
    { label: '粉鑽 ×1', weight: 2, reward: { gems: 1 } },
  ] as readonly { label: string; weight: number; reward: Reward }[],
}
