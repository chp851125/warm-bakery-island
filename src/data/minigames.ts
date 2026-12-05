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
