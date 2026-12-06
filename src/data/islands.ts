import { NPCS, type Npc } from './npcs'

export type IslandId = 'home' | 'cocoa' | 'farm' | 'berry' | 'orchard' | 'cloud'

export interface Island {
  id: IslandId
  name: string
  unlockLevel: number
  intro: string // 碼頭選單的說明
  walkers: readonly Npc[]
}

export const ISLANDS: Readonly<Record<IslandId, Island>> = {
  home: {
    id: 'home', name: '暖暖烘焙島', unlockLevel: 1, intro: '烤爐和小舖都在這裡，可取得麵團、麵粉。',
    walkers: [...Object.values(NPCS).filter((n) => ['tuan', 'chirp', 'berry', 'cocoa', 'otter'].includes(n.id))],
  },
  cocoa: {
    id: 'cocoa', name: '香香可可島', unlockLevel: 2, intro: '可可樹屋、巧克力瀑布與餅乾城堡，可取得巧克力、蜂蜜。',
    walkers: [
      { ...NPCS.cocoa, from: [49, 39], to: [61, 42], lines: ['可可樹結果子了！', '在樹下睡覺好舒服……', '巧克力蛋糕，想吃。'] },
      { ...NPCS.tuan, from: [68, 24], to: [74, 33], lines: ['聞到可可香了嗎？', '巧克力要慢慢收集。', '帶回去做巧克力麵包吧！'] },
      NPCS.bee,
    ],
  },
  farm: {
    id: 'farm', name: '暖暖農場島', unlockLevel: 3, intro: '雞舍、穀倉與風車蛋糕坊，可取得雞蛋、牛奶。',
    walkers: [
      { ...NPCS.chirp, from: [12, 24], to: [22, 31], lines: ['啾！雞舍今天好熱鬧。', '麥子黃澄澄的，真漂亮。', '蛋要新鮮的才好吃喔！'] },
      { ...NPCS.tuan, from: [46, 70], to: [58, 73], lines: ['新鮮雞蛋做蛋糕最棒。', '農場的空氣真舒服。', '帶些雞蛋回去烤麵包吧！'] },
      NPCS.cow, NPCS.sheep,
    ],
  },
  berry: {
    id: 'berry', name: '甜甜莓果島', unlockLevel: 5, intro: '草莓田、擠花小屋與果醬坊，可取得草莓、藍莓。',
    walkers: [
      { ...NPCS.berry, from: [66, 24], to: [74, 32], lines: ['歡迎來到莓果島！', '紅透的草莓最甜了。', '翻牌的時候要記清楚喔。'] },
      { ...NPCS.chirp, from: [14, 66], to: [30, 74], lines: ['啾！草莓好香。', '擠花要記住順序喔。', '啾啾，我也想幫忙！'] },
      NPCS.ladybug,
    ],
  },
  orchard: {
    id: 'orchard', name: '繽紛果園島', unlockLevel: 8, intro: '愛心形的果園，可取得蘋果、檸檬、蜜桃、櫻桃、葡萄。',
    walkers: [
      { ...NPCS.fox, from: [22, 52], to: [28, 60] },
      { ...NPCS.hedgehog, from: [52, 66], to: [44, 72] },
      { ...NPCS.tuan, from: [60, 52], to: [66, 60], lines: ['水果甜點，是我的新挑戰！', '蘋果派一定要試試。', '帶新鮮水果回去烤吧！'] },
    ],
  },
  cloud: {
    id: 'cloud', name: '軟綿雲朵島', unlockLevel: 10, intro: '飄在天上的雲朵島，雲丘、糖霜工坊與鼓台，可取得棉花糖、糖霜。',
    walkers: [
      { ...NPCS.sheep, from: [12, 56], to: [22, 70], lines: ['咩～雲朵好好睡。', '這裡的棉花糖是軟的。', '跳到雲上要抓時機喔。'] },
      { ...NPCS.chirp, from: [70, 52], to: [78, 64], lines: ['啾！我飛得比雲還高。', '鼓聲咚咚咚好好聽。', '啾啾，糖霜甜甜的。'] },
      { ...NPCS.tuan, from: [38, 78], to: [56, 82], lines: ['雲上的甜點，是新挑戰！', '棉花糖要輕輕烤。', '帶糖霜回去做點心吧！'] },
    ],
  },
}
