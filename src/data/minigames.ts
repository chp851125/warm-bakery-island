import type { MaterialId } from './materials'

export type MiniGameId = 'kneading' | 'sifting' | 'chocolateCatch'

export interface MiniGame {
  id: MiniGameId
  name: string
  unlockLevel: number
  cost: number
  material: MaterialId
  baseAmount: number
  expFail: number
  expSuccess: number
}

export const SUCCESS_MULTIPLIER = 1.5

export const MINIGAMES: Readonly<Record<MiniGameId, MiniGame>> = {
  kneading: { id: 'kneading', name: '揉麵糰', unlockLevel: 1, cost: 10, material: 'dough', baseAmount: 2, expFail: 3, expSuccess: 5 },
  sifting: { id: 'sifting', name: '控制麵粉速度', unlockLevel: 1, cost: 10, material: 'flour', baseAmount: 2, expFail: 3, expSuccess: 5 },
  chocolateCatch: { id: 'chocolateCatch', name: '接巧克力球', unlockLevel: 2, cost: 15, material: 'chocolate', baseAmount: 2, expFail: 3, expSuccess: 5 },
}

// 揉麵糰：距離單位為「揉麵區寬度」的倍數
export const KNEADING_PARAMS = {
  durationMs: 10000,
  goalDistance: 24,
  maxStepDistance: 0.5, // 單次指標事件最多計入的距離，避免瞬移灌分
  keyDistance: 0.7, // 左右方向鍵交替按一下的距離
} as const

// 控制麵粉速度：速度與目標區間單位為速度表的百分比（0–100）
export const SIFTING_PARAMS = {
  durationMs: 12000,
  goalMs: 6000, // 累積停留在目標區間多久算成功
  risePerSec: 70, // 按住時每秒增加的速度
  fallPerSec: 55, // 放開時每秒減少的速度
  zoneWidth: 26,
  zoneCenter: 50,
  zoneSwing: 22, // 目標區間中心左右擺動的幅度
  zonePeriodMs: 7000,
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const

// 接巧克力球：位置與寬度單位為遊戲區的百分比（0–100）
export const CHOCOLATE_PARAMS = {
  durationMs: 15000,
  goalCount: 10, // 接到幾顆算成功
  spawnMs: 850,
  fallMs: 2200, // 從頂端落到底部的時間
  catchY: 82, // 籃口高度
  basketWidth: 22,
  keySpeedPerSec: 90, // 按住方向鍵時籃子移動速度
  spawnMargin: 8, // 掉落位置與左右邊界的最小距離
  maxSpawnShift: 40, // 相鄰兩顆的最大水平距離
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const

// 火山控溫烘焙：不花金幣，開爐時消耗配方材料；溫度單位為溫度計的百分比（0–100）
export const BAKING_PARAMS = {
  baseYield: 2, // 一爐的基本成品數，成功時乘上 SUCCESS_MULTIPLIER
  expFail: 4,
  expSuccess: 8,
  durationMs: 18000,
  goalMs: 8000, // 累積停留在適溫區間多久算成功
  startTemp: 30,
  zoneMin: 52,
  zoneMax: 78,
  coolPerSec: 6, // 爐溫自然下降速度
  stokeHeat: 15, // 按一次加柴增加的熱量
  waterHeat: 12, // 按一次灑水減少的熱量
  lagMs: 600, // 熱量反應到溫度上的延遲，越大越慢
  eruptEveryMs: 5000, // 火山噴發間隔
  eruptWarnMs: 1200, // 噴發前多久出現預告
  eruptHeat: 20,
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const
