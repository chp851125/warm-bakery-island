import type { MaterialId } from './materials'

export type PerkId = 'sweetSign' | 'magicOven'

export interface Perk {
  id: PerkId
  name: string
  gems: number
  intro: string
}

// 永久加成：買一次終身有效
export const PERKS: Readonly<Record<PerkId, Perk>> = {
  sweetSign: { id: 'sweetSign', name: '招牌好運', gems: 5, intro: '所有麵包售價 +10%。' },
  magicOven: { id: 'magicOven', name: '魔法烤爐', gems: 8, intro: '每次烘焙多烤出 1 個。' },
}

export const SWEET_SIGN_BONUS = 0.1
export const MAGIC_OVEN_EXTRA = 1

// 魔法材料禮包：可重複購買
export const MATERIAL_PACKS: readonly { material: MaterialId; amount: number; gems: number }[] = [
  { material: 'rainbow', amount: 2, gems: 1 },
  { material: 'stardust', amount: 2, gems: 1 },
  { material: 'moonlight', amount: 2, gems: 1 },
]
