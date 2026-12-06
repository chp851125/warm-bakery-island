import type { MaterialId } from './materials'

export type RecipeId =
  | 'bun'
  | 'baguette'
  | 'chocoBread'
  | 'pineappleBun'
  | 'sponge'
  | 'croissant'
  | 'chocoCake'
  | 'strawberryBread'
  | 'brownie'
  | 'strawberryCake'

export interface Recipe {
  id: RecipeId
  name: string
  type: 'bread' | 'cake'
  unlockLevel: number
  materials: Partial<Record<MaterialId, number>>
  price: number
  intro: string // 圖鑑介紹
}

export const RECIPES: Readonly<Record<RecipeId, Recipe>> = {
  bun: { id: 'bun', name: '小圓麵包', type: 'bread', unlockLevel: 1, materials: { dough: 2 }, price: 20, intro: '圓滾滾的入門款，剛出爐最香。' },
  baguette: { id: 'baguette', name: '法式長棍', type: 'bread', unlockLevel: 2, materials: { dough: 2, flour: 1 }, price: 45, intro: '外皮酥脆，咬下去喀滋喀滋。' },
  chocoBread: { id: 'chocoBread', name: '巧克力麵包', type: 'bread', unlockLevel: 3, materials: { dough: 2, chocolate: 1 }, price: 60, intro: '麵包裡藏著融化的巧克力。' },
  pineappleBun: { id: 'pineappleBun', name: '菠蘿麵包', type: 'bread', unlockLevel: 3, materials: { dough: 2, egg: 1 }, price: 65, intro: '酥皮格紋像鳳梨，其實沒有鳳梨。' },
  sponge: { id: 'sponge', name: '海綿蛋糕', type: 'cake', unlockLevel: 4, materials: { flour: 3 }, price: 80, intro: '鬆鬆軟軟，像一朵雲。' },
  croissant: { id: 'croissant', name: '可頌', type: 'bread', unlockLevel: 4, materials: { dough: 2, flour: 2, egg: 1 }, price: 100, intro: '層層疊疊的彎月形麵包。' },
  chocoCake: { id: 'chocoCake', name: '巧克力蛋糕', type: 'cake', unlockLevel: 5, materials: { flour: 3, chocolate: 2 }, price: 140, intro: '濃濃可可香，可可熊的最愛。' },
  strawberryBread: { id: 'strawberryBread', name: '草莓麵包', type: 'bread', unlockLevel: 5, materials: { dough: 2, strawberry: 2 }, price: 115, intro: '抹上粉紅草莓醬的甜麵包。' },
  brownie: { id: 'brownie', name: '布朗尼', type: 'cake', unlockLevel: 6, materials: { flour: 2, chocolate: 3 }, price: 170, intro: '紮實濃郁，一小塊就很滿足。' },
  strawberryCake: { id: 'strawberryCake', name: '草莓蛋糕', type: 'cake', unlockLevel: 7, materials: { flour: 2, egg: 2, strawberry: 3 }, price: 230, intro: '節日必備的豪華蛋糕。' },
}
