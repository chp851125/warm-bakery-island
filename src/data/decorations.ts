export type DecorationId = 'flowerbed' | 'mailbox' | 'lamp' | 'bench' | 'balloons' | 'fountain'

export interface Decoration {
  id: DecorationId
  name: string
  unlockLevel: number
  price: number // 金幣
  intro: string
  at: readonly [number, number] // 主島上的擺放位置（360×480 座標，底部中央）
}

export const DECORATIONS: Readonly<Record<DecorationId, Decoration>> = {
  flowerbed: { id: 'flowerbed', name: '小花圃', unlockLevel: 1, price: 80, intro: '三朵花排排站。', at: [128, 440] },
  mailbox: { id: 'mailbox', name: '圓圓郵筒', unlockLevel: 1, price: 150, intro: '等著客人寄來的信。', at: [40, 342] },
  lamp: { id: 'lamp', name: '暖光路燈', unlockLevel: 2, price: 200, intro: '照亮回烘焙坊的路。', at: [108, 176] },
  bench: { id: 'bench', name: '休息長椅', unlockLevel: 3, price: 300, intro: '坐下來吃個麵包吧。', at: [262, 352] },
  balloons: { id: 'balloons', name: '慶祝氣球', unlockLevel: 4, price: 450, intro: '飄在山頭的彩色氣球。', at: [232, 92] },
  fountain: { id: 'fountain', name: '許願噴水池', unlockLevel: 5, price: 800, intro: '噗嚕噗嚕冒著水花。', at: [180, 292] },
}
