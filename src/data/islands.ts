import { NPCS, type Npc } from './npcs'

export type IslandId = 'home' | 'farm' | 'berry'

export interface Island {
  id: IslandId
  name: string
  unlockLevel: number
  intro: string // 碼頭選單的說明
  walkers: readonly Npc[]
}

export const ISLANDS: Readonly<Record<IslandId, Island>> = {
  home: {
    id: 'home', name: '暖暖烘焙島', unlockLevel: 1, intro: '烤爐、小舖和倉庫都在這裡。',
    walkers: Object.values(NPCS),
  },
  farm: {
    id: 'farm', name: '暖暖農場島', unlockLevel: 3, intro: '磨坊、雞舍與穀倉，收集麵粉、雞蛋和麵團。',
    walkers: [
      { ...NPCS.chirp, from: [12, 24], to: [22, 31], lines: ['啾！雞舍今天好熱鬧。', '麥子黃澄澄的，真漂亮。', '蛋要新鮮的才好吃喔！'] },
      { ...NPCS.tuan, from: [30, 70], to: [56, 73], lines: ['好麵粉要細細地篩。', '農場的空氣真舒服。', '帶些材料回去烤麵包吧！'] },
    ],
  },
  berry: {
    id: 'berry', name: '甜甜莓果島', unlockLevel: 5, intro: '草莓田與可可樹屋，收集草莓和巧克力。',
    walkers: [
      { ...NPCS.berry, from: [66, 24], to: [74, 32], lines: ['歡迎來到莓果島！', '紅透的草莓最甜了。', '翻牌的時候要記清楚喔。'] },
      { ...NPCS.cocoa, from: [14, 66], to: [30, 74], lines: ['可可樹結果子了！', '在樹下睡覺好舒服……', '巧克力蛋糕，想吃。'] },
    ],
  },
}
