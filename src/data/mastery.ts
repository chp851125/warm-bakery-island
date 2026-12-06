// 麵包熟練度：累計烘焙數量達門檻得 1～5 星，每顆星提高售價
export const MASTERY = {
  thresholds: [10, 30, 60, 100, 160], // 第 1～5 星所需累計烘焙數
  bonusPerStar: 0.1, // 每顆星售價 +10%
}
