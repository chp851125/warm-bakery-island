import type { NpcId } from './npcs'
import type { RecipeId } from './recipes'

export interface Order {
  npc: NpcId
  recipe: RecipeId
  count: number
}

export const ORDER_PARAMS = {
  slots: 3, // 訂單板上同時張貼的張數
  maxCount: 3, // 單張訂單最多要幾個
  rewardRate: 1.6, // 相對於小舖售價的倍率
  expPerItem: 8,
} as const
