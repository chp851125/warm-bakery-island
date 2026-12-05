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
