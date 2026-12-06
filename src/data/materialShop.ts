import type { MaterialId } from './materials'

// 材料雜貨鋪：花金幣直接買材料（單價刻意比玩小遊戲貴，省時間用）；魔法材料不賣
export const MATERIAL_SHOP_PRICES: Readonly<Partial<Record<MaterialId, number>>> = {
  dough: 8, flour: 8, chocolate: 12, egg: 12, milk: 12, strawberry: 14, honey: 14, butter: 14, apple: 16, lemon: 16, peach: 16, cherry: 18, blueberry: 16, grape: 18, marshmallow: 18, sugar: 18,
}

export const MATERIAL_SHOP_BATCHES = [1, 5] as const
