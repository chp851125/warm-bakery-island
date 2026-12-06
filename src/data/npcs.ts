export type NpcId = 'tuan' | 'chirp' | 'berry' | 'cocoa' | 'bee' | 'cow' | 'sheep' | 'ladybug' | 'otter' | 'fox' | 'hedgehog'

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
  bee: {
    id: 'bee', name: '蜜蜜蜂', from: [28, 60], to: [40, 66], walkMs: 5000,
    lines: ['嗡嗡～蜂蜜剛採好！', '可可花的蜜最香甜。', '麵包抹蜂蜜，超幸福。'],
    greet: '嗡嗡！有加蜂蜜的點心嗎？', thanks: '嗡嗡！甜到心坎裡！',
  },
  cow: {
    id: 'cow', name: '牛牛', from: [66, 50], to: [74, 58], walkMs: 9000,
    lines: ['哞～今天的牛奶很濃喔。', '牛奶和麵包最搭了。', '慢慢吃草，慢慢生活。'],
    greet: '哞！有適合配牛奶的麵包嗎？', thanks: '哞～謝謝招待！',
  },
  sheep: {
    id: 'sheep', name: '咩咩羊', from: [30, 50], to: [40, 56], walkMs: 8000,
    lines: ['咩～我的毛軟綿綿。', '麥田的風好舒服。', '數羊數到睡著了……'],
    greet: '咩！可以買一個軟軟的麵包嗎？', thanks: '咩咩～好鬆軟！',
  },
  ladybug: {
    id: 'ladybug', name: '瓢瓢', from: [38, 52], to: [50, 58], walkMs: 6000,
    lines: ['草莓葉下面最涼快。', '我身上有七顆點點喔。', '翻牌時我會偷偷幫你看。'],
    greet: '有草莓口味的嗎？', thanks: '太好了，點點都開心得發亮！',
  },
  otter: {
    id: 'otter', name: '浪浪獺', from: [35, 78], to: [48, 82], walkMs: 7000,
    lines: ['碼頭的海風好舒服～', '坐船去別的島看看吧！', '每座島的材料都不一樣喔。'],
    greet: '剛下船，肚子好餓！', thanks: '謝謝！我要邊划船邊吃。',
  },
  fox: {
    id: 'fox', name: '果果狐', from: [22, 52], to: [28, 60], walkMs: 6500,
    lines: ['蜜桃熟了，聞得到喔！', '檸檬酸酸的才好吃。', '果園裡的故事我都知道。'],
    greet: '有水果口味的點心嗎？', thanks: '酸酸甜甜，剛剛好！',
  },
  hedgehog: {
    id: 'hedgehog', name: '刺刺蝟', from: [52, 66], to: [44, 72], walkMs: 8000,
    lines: ['我的刺上插滿了蘋果。', '蘋果派是我的最愛。', '輕輕摸，不會刺人喔。'],
    greet: '有蘋果做的點心嗎？', thanks: '謝謝！我要背回家慢慢吃。',
  },
}
