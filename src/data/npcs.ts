export type NpcId = 'tuan' | 'chirp' | 'berry' | 'cocoa'

export interface Npc {
  id: NpcId
  name: string
  /** 島上走動的起點與終點（島寬、島高的百分比，為角色左上角） */
  from: readonly [number, number]
  to: readonly [number, number]
  walkMs: number // 單程時間
  lines: readonly string[] // 在島上說的話
  greet: string // 到小舖時的招呼
  thanks: string // 買到麵包後的回應
}

export const NPC_PARAMS = { bubbleMs: 3500 } as const

export const NPCS: Record<NpcId, Npc> = {
  tuan: {
    id: 'tuan', name: '糰糰師傅', from: [13, 31], to: [22, 35], walkMs: 6000,
    lines: ['揉麵糰要有耐心喔！', '火山今天的火候很棒。', '去遊戲工坊收集材料吧！'],
    greet: '我來看看你的手藝！', thanks: '嗯！很有師傅的架勢。',
  },
  chirp: {
    id: 'chirp', name: '啾啾', from: [74, 30], to: [70, 23], walkMs: 5000,
    lines: ['啾！蛋黃要接好喔。', '我聞到麵包香了！', '啾啾，今天天氣真好。'],
    greet: '啾！有熱騰騰的麵包嗎？', thanks: '啾啾！好好吃！',
  },
  berry: {
    id: 'berry', name: '莓莓兔', from: [1, 56], to: [3, 49], walkMs: 7000,
    lines: ['草莓蛋糕是我的最愛！', '升級就能學到新配方喔。', '一起去摘草莓好嗎？'],
    greet: '請問今天有什麼點心？', thanks: '謝謝你，我要帶回家分享！',
  },
  cocoa: {
    id: 'cocoa', name: '可可熊', from: [73, 71], to: [68, 76], walkMs: 8000,
    lines: ['巧克力球，接住它！', '賣麵包可以賺金幣喔。', '呼啊……好想睡午覺。'],
    greet: '肚子餓了……有麵包嗎？', thanks: '好滿足！下次還要來。',
  },
}
