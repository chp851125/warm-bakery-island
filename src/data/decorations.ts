export type DecorationId = 'flowerbed' | 'mailbox' | 'lamp' | 'bench' | 'balloons' | 'fountain' | 'rainbowArch' | 'starLantern' | 'sunflower' | 'signpost' | 'picnic' | 'scarecrow' | 'pond' | 'crystalTree' | 'starTent'

export interface Decoration {
  id: DecorationId
  name: string
  unlockLevel: number
  price: number // 金幣
  gems?: number // 粉鑽價（有值就只在粉鑽商店販售）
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
  rainbowArch: { id: 'rainbowArch', name: '彩虹拱門', unlockLevel: 5, price: 0, gems: 3, intro: '走過去會有好運氣。', at: [300, 250] },
  starLantern: { id: 'starLantern', name: '星光燈籠', unlockLevel: 8, price: 0, gems: 4, intro: '夜裡會悄悄亮起來。', at: [60, 250] },
  sunflower: { id: 'sunflower', name: '向日葵', unlockLevel: 2, price: 120, intro: '永遠朝著太陽笑。', at: [34,196] },
  signpost: { id: 'signpost', name: '木指標', unlockLevel: 3, price: 180, intro: '指向烤爐、小舖和碼頭。', at: [250,215] },
  picnic: { id: 'picnic', name: '野餐墊', unlockLevel: 4, price: 260, intro: '鋪在草地上，擺滿點心。', at: [300,300] },
  scarecrow: { id: 'scarecrow', name: '麵包稻草人', unlockLevel: 6, price: 380, intro: '戴著麵包帽的稻草人。', at: [222,424] },
  pond: { id: 'pond', name: '小池塘', unlockLevel: 7, price: 600, intro: '荷葉上有小青蛙。', at: [56,404] },
  crystalTree: { id: 'crystalTree', name: '水晶樹', unlockLevel: 10, price: 0, gems: 5, intro: '樹葉是亮晶晶的水晶。', at: [330,330] },
  starTent: { id: 'starTent', name: '星空帳篷', unlockLevel: 12, price: 0, gems: 6, intro: '躺在裡面數星星。', at: [292,152] },
}
