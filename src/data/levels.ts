export const MAX_LEVEL = 15

// 累積經驗門檻，index 0 對應 Lv1
export const LEVEL_EXP = [0, 30, 80, 150, 250, 380, 540, 740, 980, 1260, 1580, 1940, 2340, 2790, 3290] as const

// 升級里程碑：到達該等級時獲得的粉鑽
export const LEVEL_GEMS: Readonly<Partial<Record<number, number>>> = { 3: 1, 5: 2, 7: 3, 10: 5, 12: 5, 15: 8 }
