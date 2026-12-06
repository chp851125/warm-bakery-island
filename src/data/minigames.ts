import type { IslandId } from './islands'
import type { MaterialId } from './materials'

export type MiniGameId =
  | 'kneading'
  | 'sifting'
  | 'flourBag'
  | 'chocolateCatch'
  | 'cocoaCrack'
  | 'eggDrop'
  | 'eggSort'
  | 'berryMemory'
  | 'cakeStack'
  | 'pipingMemory'
  | 'milkMix'
  | 'honeyFlower'
  | 'ovenBell'
  | 'riverDodge'
  | 'eggCount'
  | 'berryOdd'
  | 'butterChurn'
  | 'applePick'
  | 'lemonSqueeze'
  | 'peachPick'
  | 'mouseWhack'
  | 'cupShuffle'
  | 'milkRhythm'
  | 'berryOrder'
  | 'bakeFlip'
  | 'honeyMaze'
  | 'lemonMath'
  | 'applePour'
  | 'sliceFruit'
  | 'jamStir'
  | 'brickBreak'
  | 'colorWord'
  | 'cookieRun'
  | 'arrowDash'
  | 'balloonPop'
  | 'drumLane'
  | 'cakeSlot'
  | 'hayHanoi'
  | 'jarMatch'
  | 'sugarSlide'
  | 'cherryShadow'
  | 'icingTrace'
  | 'peachSeesaw'
  | 'cloudHop'
  | 'sugarClaw'
  | 'grapeWash'
  | 'grapeStomp'

export interface MiniGame {
  id: MiniGameId
  name: string
  island: IslandId // 每款遊戲只在一座島上；同一種材料只在同一座島取得
  unlockLevel: number
  cost: number
  material: MaterialId
  baseAmount: number
  expFail: number
  expSuccess: number
}

export const SUCCESS_MULTIPLIER = 1.5

// 困難模式成功時的稀有掉落機率：粉鑽、隨機魔法材料各自獨立判定，刻意設低，讓玩家慢慢湊
export const HARD_DROPS = { gemChance: 0.15, gems: 1, magicChance: 0.12, magicAmount: 1 } as const

// 每款小遊戲都有一般與困難兩種玩法：困難花費相同，但限時、完成度要夠高，成功才有機會掉稀有素材
export const CHALLENGE = { minScore: 90, timeLimitMs: 40000 } as const

export const MINIGAMES: Readonly<Record<MiniGameId, MiniGame>> = {
  kneading: { id: 'kneading', island: 'home', name: '揉麵糰', unlockLevel: 1, cost: 10, material: 'dough', baseAmount: 2, expFail: 3, expSuccess: 5 },
  sifting: { id: 'sifting', island: 'home', name: '篩麵粉挑雜質', unlockLevel: 1, cost: 10, material: 'flour', baseAmount: 2, expFail: 3, expSuccess: 5 },
  flourBag: { id: 'flourBag', island: 'home', name: '裝麵粉袋', unlockLevel: 1, cost: 10, material: 'flour', baseAmount: 2, expFail: 3, expSuccess: 5 },
  chocolateCatch: { id: 'chocolateCatch', island: 'cocoa', name: '接巧克力球', unlockLevel: 2, cost: 15, material: 'chocolate', baseAmount: 2, expFail: 3, expSuccess: 5 },
  cocoaCrack: { id: 'cocoaCrack', island: 'cocoa', name: '敲可可果', unlockLevel: 2, cost: 15, material: 'chocolate', baseAmount: 2, expFail: 3, expSuccess: 5 },
  eggDrop: { id: 'eggDrop', island: 'farm', name: '打蛋接蛋黃', unlockLevel: 3, cost: 15, material: 'egg', baseAmount: 2, expFail: 4, expSuccess: 7 },
  eggSort: { id: 'eggSort', island: 'farm', name: '雞蛋分籃', unlockLevel: 3, cost: 15, material: 'egg', baseAmount: 2, expFail: 4, expSuccess: 7 },
  berryMemory: { id: 'berryMemory', island: 'berry', name: '摘草莓翻翻牌', unlockLevel: 5, cost: 20, material: 'strawberry', baseAmount: 2, expFail: 5, expSuccess: 9 },
  cakeStack: { id: 'cakeStack', island: 'farm', name: '疊蛋糕塔', unlockLevel: 4, cost: 25, material: 'egg', baseAmount: 4, expFail: 7, expSuccess: 13 },
  pipingMemory: { id: 'pipingMemory', island: 'berry', name: '記憶擠花', unlockLevel: 6, cost: 30, material: 'strawberry', baseAmount: 4, expFail: 8, expSuccess: 15 },
  milkMix: { id: 'milkMix', island: 'farm', name: '牛奶裝桶', unlockLevel: 4, cost: 20, material: 'milk', baseAmount: 2, expFail: 5, expSuccess: 9 },
  honeyFlower: { id: 'honeyFlower', island: 'cocoa', name: '採花蜜', unlockLevel: 6, cost: 20, material: 'honey', baseAmount: 2, expFail: 6, expSuccess: 11 },
  ovenBell: { id: 'ovenBell', island: 'home', name: '烤爐叮叮鈴', unlockLevel: 2, cost: 10, material: 'dough', baseAmount: 2, expFail: 3, expSuccess: 6 },
  riverDodge: { id: 'riverDodge', island: 'cocoa', name: '巧克力河閃石頭', unlockLevel: 5, cost: 30, material: 'chocolate', baseAmount: 4, expFail: 7, expSuccess: 14 },
  eggCount: { id: 'eggCount', island: 'farm', name: '數數小雞蛋', unlockLevel: 5, cost: 20, material: 'egg', baseAmount: 2, expFail: 5, expSuccess: 9 },
  butterChurn: { id: 'butterChurn', island: 'farm', name: '攪奶油', unlockLevel: 7, cost: 20, material: 'butter', baseAmount: 2, expFail: 6, expSuccess: 11 },
  applePick: { id: 'applePick', island: 'orchard', name: '搖樹摘蘋果', unlockLevel: 8, cost: 30, material: 'apple', baseAmount: 2, expFail: 8, expSuccess: 14 },
  lemonSqueeze: { id: 'lemonSqueeze', island: 'orchard', name: '擠檸檬汁', unlockLevel: 8, cost: 30, material: 'lemon', baseAmount: 2, expFail: 8, expSuccess: 14 },
  peachPick: { id: 'peachPick', island: 'orchard', name: '蜜桃挑大小', unlockLevel: 8, cost: 30, material: 'peach', baseAmount: 2, expFail: 8, expSuccess: 14 },
  berryOdd: { id: 'berryOdd', island: 'berry', name: '找不同草莓', unlockLevel: 6, cost: 25, material: 'strawberry', baseAmount: 3, expFail: 6, expSuccess: 11 },
  mouseWhack: { id: 'mouseWhack', island: 'home', name: '趕走偷麵粉小鼠', unlockLevel: 3, cost: 12, material: 'flour', baseAmount: 2, expFail: 4, expSuccess: 7 },
  cupShuffle: { id: 'cupShuffle', island: 'cocoa', name: '巧克力杯子找找', unlockLevel: 6, cost: 20, material: 'chocolate', baseAmount: 2, expFail: 6, expSuccess: 11 },
  milkRhythm: { id: 'milkRhythm', island: 'farm', name: '擠牛奶節拍', unlockLevel: 6, cost: 20, material: 'milk', baseAmount: 2, expFail: 6, expSuccess: 11 },
  berryOrder: { id: 'berryOrder', island: 'berry', name: '草莓照順序點', unlockLevel: 7, cost: 25, material: 'strawberry', baseAmount: 3, expFail: 6, expSuccess: 11 },
  bakeFlip: { id: 'bakeFlip', island: 'home', name: '烤盤翻翻', unlockLevel: 5, cost: 25, material: 'dough', baseAmount: 4, expFail: 7, expSuccess: 13 },
  honeyMaze: { id: 'honeyMaze', island: 'cocoa', name: '蜜蜂迷宮', unlockLevel: 7, cost: 30, material: 'honey', baseAmount: 4, expFail: 8, expSuccess: 15 },
  lemonMath: { id: 'lemonMath', island: 'orchard', name: '檸檬算數', unlockLevel: 8, cost: 30, material: 'lemon', baseAmount: 2, expFail: 8, expSuccess: 14 },
  sliceFruit: { id: 'sliceFruit', island: 'orchard', name: '切櫻桃', unlockLevel: 9, cost: 30, material: 'cherry', baseAmount: 2, expFail: 8, expSuccess: 15 },
  jamStir: { id: 'jamStir', island: 'berry', name: '攪藍莓果醬', unlockLevel: 6, cost: 25, material: 'blueberry', baseAmount: 2, expFail: 6, expSuccess: 11 },
  brickBreak: { id: 'brickBreak', island: 'cocoa', name: '巧克力打磚塊', unlockLevel: 4, cost: 20, material: 'chocolate', baseAmount: 3, expFail: 5, expSuccess: 10 },
  colorWord: { id: 'colorWord', island: 'cocoa', name: '可可糖衣配色', unlockLevel: 2, cost: 12, material: 'chocolate', baseAmount: 2, expFail: 4, expSuccess: 7 },
  cookieRun: { id: 'cookieRun', island: 'cocoa', name: '餅乾小兵快跑', unlockLevel: 5, cost: 15, material: 'chocolate', baseAmount: 2, expFail: 5, expSuccess: 9 },
  cakeSlot: { id: 'cakeSlot', island: 'farm', name: '蛋糕拉霸機', unlockLevel: 5, cost: 15, material: 'egg', baseAmount: 2, expFail: 5, expSuccess: 9 },
  hayHanoi: { id: 'hayHanoi', island: 'farm', name: '搬麥桿堆', unlockLevel: 6, cost: 20, material: 'egg', baseAmount: 3, expFail: 6, expSuccess: 11 },
  icingTrace: { id: 'icingTrace', island: 'berry', name: '描糖霜線', unlockLevel: 5, cost: 20, material: 'strawberry', baseAmount: 2, expFail: 5, expSuccess: 9 },
  jarMatch: { id: 'jarMatch', island: 'berry', name: '果醬罐消消樂', unlockLevel: 7, cost: 25, material: 'blueberry', baseAmount: 2, expFail: 6, expSuccess: 11 },
  peachSeesaw: { id: 'peachSeesaw', island: 'orchard', name: '蜜桃蹺蹺板', unlockLevel: 8, cost: 30, material: 'peach', baseAmount: 2, expFail: 8, expSuccess: 14 },
  cherryShadow: { id: 'cherryShadow', island: 'orchard', name: '櫻桃影子配對', unlockLevel: 9, cost: 30, material: 'cherry', baseAmount: 2, expFail: 8, expSuccess: 15 },
  cloudHop: { id: 'cloudHop', island: 'cloud', name: '雲朵跳跳', unlockLevel: 10, cost: 35, material: 'marshmallow', baseAmount: 2, expFail: 9, expSuccess: 16 },
  balloonPop: { id: 'balloonPop', island: 'cloud', name: '戳彩色氣球', unlockLevel: 10, cost: 35, material: 'marshmallow', baseAmount: 2, expFail: 9, expSuccess: 16 },
  grapeWash: { id: 'grapeWash', island: 'orchard', name: '洗葡萄', unlockLevel: 9, cost: 30, material: 'grape', baseAmount: 2, expFail: 8, expSuccess: 15 },
  grapeStomp: { id: 'grapeStomp', island: 'orchard', name: '踩葡萄', unlockLevel: 10, cost: 30, material: 'grape', baseAmount: 2, expFail: 8, expSuccess: 15 },
  sugarClaw: { id: 'sugarClaw', island: 'cloud', name: '糖果夾夾樂', unlockLevel: 11, cost: 35, material: 'sugar', baseAmount: 2, expFail: 10, expSuccess: 17 },
  sugarSlide: { id: 'sugarSlide', island: 'cloud', name: '糖塊滑滑樂', unlockLevel: 11, cost: 35, material: 'sugar', baseAmount: 3, expFail: 10, expSuccess: 18 },
  drumLane: { id: 'drumLane', island: 'cloud', name: '雲端打鼓', unlockLevel: 12, cost: 40, material: 'sugar', baseAmount: 2, expFail: 10, expSuccess: 18 },
  arrowDash: { id: 'arrowDash', island: 'cloud', name: '方向快打', unlockLevel: 12, cost: 40, material: 'marshmallow', baseAmount: 2, expFail: 10, expSuccess: 18 },
  applePour: { id: 'applePour', island: 'orchard', name: '倒蘋果汁', unlockLevel: 8, cost: 30, material: 'apple', baseAmount: 2, expFail: 8, expSuccess: 14 },
}

// 揉麵糰：距離單位為「揉麵區寬度」的倍數
export const KNEADING_PARAMS = {
  durationMs: 10000,
  goalDistance: 24,
  maxStepDistance: 0.5, // 單次指標事件最多計入的距離，避免瞬移灌分
  keyDistance: 0.7, // 左右方向鍵交替按一下的距離
} as const

// 篩麵粉挑雜質：麵粉篩分成格子，物件隨機出現、逾時消失
export const SIFTING_PARAMS = {
  durationMs: 15000,
  goalCount: 10, // 挑出幾個雜質算成功
  columns: 4,
  rows: 3,
  spawnMs: 600,
  lifeMs: 2000, // 物件停留時間
  flourChance: 0.35, // 出現麵粉塊的機率，其餘平分給小石子與葉子
  penalty: 1, // 點到麵粉塊扣幾個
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

// 打蛋接蛋黃：碗左右來回移動，打蛋瞬間停住；位置單位為遊戲區的百分比（0–100）
export const EGG_PARAMS = {
  durationMs: 20000,
  goalCount: 8, // 接到幾顆算成功
  fallMs: 700, // 蛋黃從打蛋處落到碗口的時間
  dropY: 16, // 蛋的高度
  catchY: 80, // 碗口高度
  bowlWidth: 24,
  catchRatio: 0.8, // 蛋黃落在碗寬的多少比例內算接到
  minSpeedPerSec: 50, // 碗每次打蛋後在此範圍內換速度
  maxSpeedPerSec: 80,
  eggMinX: 30,
  eggMaxX: 70,
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const

// 摘草莓翻翻牌：翻開兩張相同的牌就配對成功
export const BERRY_PARAMS = {
  durationMs: 40000,
  pairs: 6, // 最多 6（圖案種類數）
  columns: 4,
  previewMs: 2000, // 開局先讓玩家看牌，不計時
  mismatchMs: 800, // 配錯時停留多久再蓋回
  maxFrameMs: 50,
} as const

// 裝麵粉袋：按住倒粉、放開停止；高度單位為麵粉袋的百分比（0–100）
export const FLOUR_BAG_PARAMS = {
  durationMs: 20000,
  goalCount: 5, // 裝好幾袋算成功
  fillPerSec: 55,
  targetMin: 45, // 目標線高度在此範圍內隨機
  targetMax: 85,
  tolerance: 8, // 與目標線差距在此以內算裝好
  restMs: 600, // 放開後展示結果多久再換下一袋
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const

// 敲可可果：連點敲開
export const COCOA_PARAMS = {
  durationMs: 15000,
  goalCount: 5, // 敲開幾顆算成功
  minHits: 6, // 每顆需要的敲擊次數在此範圍內隨機
  maxHits: 10,
} as const

// 雞蛋分籃：依顏色把蛋放進左右籃子
export const EGG_SORT_PARAMS = {
  durationMs: 20000,
  goalCount: 15, // 分對幾顆算成功
  preview: 4, // 畫面上排隊的蛋數
  penalty: 1, // 放錯扣幾顆
  wrongLockMs: 500, // 放錯後暫停操作多久
} as const

// 疊蛋糕塔：位置、寬度、高度單位為遊戲區的百分比（0–100）
export const CAKE_STACK_PARAMS = {
  goalLayers: 8, // 疊幾層算成功（含底座與移動層需放得進遊戲區）
  layerHeight: 9,
  startWidth: 36,
  speedPerSec: 55,
  speedStepPerSec: 7, // 每疊一層加快多少
  perfectOffset: 1.5, // 偏差在此以內視為對齊，不切掉
  maxFrameMs: 50, // 單一畫面更新最多計入的時間，避免切換分頁後跳秒
} as const

// 記憶擠花：記住奶油亮起的順序後照樣點一次
export const PIPING_PARAMS = {
  rounds: 5, // 過幾回合算成功
  startLength: 3, // 第一回合的順序長度，之後每回合加 1
  lives: 1, // 可失誤次數
  leadMs: 800, // 示範開始前的停頓
  flashMs: 480,
  flashStepMs: 45, // 每過一回合亮燈縮短多少
  minFlashMs: 280,
  gapMs: 180,
  pressMs: 200, // 玩家點擊時亮多久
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

// 牛奶裝桶：挑幾瓶牛奶，容量加起來剛好等於目標
export const MILK_PARAMS = {
  durationMs: 40000,
  goalCount: 5, // 裝滿幾桶算成功
  bottles: 6,
  maxVolume: 6, // 每瓶容量 1～此值
  minPick: 2, // 目標至少由幾瓶湊成
  maxPick: 3,
  wrongLockMs: 700, // 倒太多後暫停操作多久
} as const

// 採花蜜：花朵打散排列，照數字順序點
export const HONEY_PARAMS = {
  durationMs: 30000,
  goalCount: 24, // 採到幾朵算成功
  columns: 4,
  flowers: 12, // 一片花田的朵數，採完換下一片
  penaltyMs: 1500, // 點錯扣的時間
} as const

// 烤爐叮叮鈴：小鈴隨機響起，在時限內點下去
export const BELL_PARAMS = {
  rounds: 6,
  goalCount: 4, // 叮到幾次算成功
  minWaitMs: 1200,
  maxWaitMs: 3200,
  windowMs: 700, // 響起後多久內點才算數
} as const

// 巧克力河閃石頭：位置、高度單位為遊戲區的百分比（0–100）
export const DODGE_PARAMS = {
  durationMs: 20000,
  lanes: 3,
  lives: 3,
  spawnMs: 800, // 石頭出現間隔，隨時間縮短
  fallMs: 1800, // 從頂端落到底部的時間
  hitY: 70, // 小船所在高度（石頭經過此區間且同水道算撞到）
  maxFrameMs: 50,
} as const

// 數數小雞蛋：雞窩亮起幾顆蛋，記住後選出數量
export const EGG_COUNT_PARAMS = {
  rounds: 8,
  goalCount: 6, // 答對幾回合算成功
  columns: 4,
  rows: 2,
  startEggs: 2, // 蛋數從這裡開始，每兩回合上限加 1
  maxEggs: 7,
  showMs: 1300, // 蛋顯示多久（隨回合略縮短）
} as const

// 找不同草莓：一堆草莓裡點出顏色不同的那顆；亮度差單位為 %
export const BERRY_ODD_PARAMS = {
  durationMs: 25000,
  goalCount: 10, // 找到幾次算成功
  startSize: 2, // 每邊幾顆，每 growEvery 次加 1 直到 maxSize
  maxSize: 5,
  growEvery: 2,
  startDiff: 22,
  minDiff: 7,
  diffStep: 2,
  penaltyMs: 1500,
} as const

// 攪奶油：狂點攪拌棒，進度條會一直回落，要在時間內衝滿
export const CHURN_PARAMS = {
  durationMs: 10000,
  gainPerTap: 6, // 每次點擊增加的進度（%）
  decayPerSec: 22, // 每秒回落（%）
  goalFills: 3, // 衝滿幾次算成功
} as const

// 搖樹摘蘋果：紅蘋果要點掉，綠蘋果還沒熟不能點
export const APPLE_PICK_PARAMS = {
  columns: 3,
  rows: 3,
  appears: 22, // 總共冒出幾顆
  goalCount: 12, // 摘到幾顆紅蘋果算成功
  intervalMs: 650,
  showMs: 1000,
  greenChance: 0.25,
} as const

// 擠檸檬汁：狂點按鈕灌滿汁量，汁會一直流失
export const LEMON_PARAMS = {
  durationMs: 12000,
  goalCups: 3,
  gainPerPress: 8, // 每次點擊增加的汁量（%）
  drainPerSec: 12, // 每秒流失的汁量（%）
} as const

// 蜜桃挑大小：三顆蜜桃點最大的，差距越來越小
export const PEACH_PARAMS = {
  rounds: 10,
  goalCount: 7,
  roundMs: 2600,
  baseSize: 56, // 最小桃子的大小（%）
  startGap: 22, // 起始大小差
  minGap: 7,
} as const

// 趕走偷麵粉小鼠：洞裡冒出小鼠要點掉，點到小白兔扣分
export const MOUSE_PARAMS = {
  durationMs: 15000,
  goalCount: 10,
  columns: 3,
  rows: 3,
  spawnMs: 650,
  lifeMs: 1200,
  friendChance: 0.25,
  penalty: 1,
  maxFrameMs: 50,
} as const

// 巧克力杯子找找：看清巧克力在哪個杯子下，杯子交換後再找出來
export const CUP_PARAMS = {
  rounds: 6,
  goalCount: 4,
  startSwaps: 3,
  maxSwaps: 7,
  startSwapMs: 520,
  minSwapMs: 260,
  speedUpMs: 45,
  revealMs: 1000,
} as const

// 擠牛奶節拍：光圈縮到目標圈時點一下，時間單位為毫秒
export const RHYTHM_PARAMS = {
  beats: 12,
  goalCount: 8,
  beatMs: 1100,
  approachMs: 900,
  goodMs: 230, // 與準點相差多少毫秒內算成功
  startScale: 2.4,
} as const

// 草莓照順序點：由小到大依序點編號，點錯加罰時
export const BERRY_ORDER_PARAMS = {
  rounds: [5, 7, 9],
  columns: 4,
  rows: 3,
  timeMs: 28000,
  penaltyMs: 1500,
  maxFrameMs: 50,
} as const

// 烤盤翻翻（燈號謎題）：點一格會翻轉自己與上下左右，把九個麵包都烤成金黃色
export const BAKE_FLIP_PARAMS = {
  size: 3,
  scrambles: [3, 4, 5], // 每回合打亂的步數
  timeMs: 45000,
  maxFrameMs: 50,
} as const

// 蜂蜜迷宮：用方向鍵或按鈕帶小蜜蜂走到花朵
export const HONEY_MAZE_PARAMS = {
  sizes: [5, 6, 7], // 每回合迷宮邊長
  timeMs: 50000,
  maxFrameMs: 50,
} as const

// 檸檬算數：選出正確答案，答錯扣時間
export const LEMON_MATH_PARAMS = {
  questions: 10,
  goalCount: 7,
  timeMs: 30000,
  penaltyMs: 2500,
  maxFrameMs: 50,
} as const

// 倒蘋果汁：按住倒、放開停，停在目標線附近
export const APPLE_POUR_PARAMS = {
  rounds: 5,
  goalCount: 3,
  fillPerSec: 55, // 每秒上升的百分比
  tolerance: 7, // 與目標線差多少百分點內算成功
  minTarget: 35,
  maxTarget: 90,
} as const

// 切櫻桃：劃過掉落的櫻桃，別切到石頭
export const SLICE_PARAMS = {
  durationMs: 22000,
  spawnMs: 600,
  fallMs: 2400,
  goalCount: 16,
  stoneChance: 0.2,
  penalty: 2,
  radiusPx: 30,
} as const

// 攪藍莓果醬：繞圈攪拌，停太久會燒焦
export const JAM_PARAMS = {
  durationMs: 20000,
  goalTurns: 10,
  idleMs: 700, // 超過這麼久沒攪就開始倒退
  burnPerSec: 0.8,
  keyTurn: 0.12, // 鍵盤每按一下算幾圈
} as const

// 巧克力打磚塊
export const BRICK_PARAMS = {
  durationMs: 45000,
  columns: 6,
  rows: 4,
  lives: 3,
  speed: 260, // 球速 px/秒
  paddleWidthPct: 22,
  goalRatio: 0.8, // 打碎幾成磚塊算成功
} as const

// 輕量小遊戲參數（kit 骨架）：goal 為達標數量，timeMs 為時限
export const KIT_PARAMS = {
  colorWord: { goal: 10, timeMs: 25000 },
  cookieRun: { goal: 8, timeMs: 30000, jumpSpeed: 165, gravity: 380, obstacleSpeed: 48, spawnMinMs: 1100, spawnMaxMs: 1900 },
  arrowDash: { goal: 14, timeMs: 20000 },
  balloonPop: { goal: 10, timeMs: 25000, spawnMs: 650, riseSec: 3.2, switchEvery: 4 },
  drumLane: { goal: 12, notes: 18, timeMs: 30000, spawnMs: 750, fallSec: 1.6, zone: [66, 94] },
  cakeSlot: { goal: 3, rounds: 5, stepMs: 240, timeMs: 45000 },
  hayHanoi: { disks: 3, timeMs: 45000 },
  jarMatch: { goal: 30, timeMs: 30000, size: 5 },
  sugarSlide: { size: 3, scramble: 14, timeMs: 50000 },
  cherryShadow: { goal: 8, timeMs: 25000 },
  icingTrace: { timeMs: 25000, tolerance: 16 },
  peachSeesaw: { goal: 12, timeMs: 30000, power: 170, noiseMs: 1200, noise: 28 },
  cloudHop: { goal: 5, timeMs: 30000, reach: 16 },
  grapeWash: { goal: 8, timeMs: 25000, scrubMs: 450, shown: 3 },
  grapeStomp: { goal: 28, timeMs: 18000 },
  sugarClaw: { goal: 5, timeMs: 30000, dropMs: 700, tolerance: 8 },
} as const
