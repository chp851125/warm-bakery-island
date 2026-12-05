// 店面離線自動販售：離開遊戲期間每隔一段時間賣出 1 個成品
export const OFFLINE_PARAMS = {
  saleIntervalMs: 5 * 60 * 1000,
  maxMs: 4 * 60 * 60 * 1000, // 最多累積的離線時間
} as const
