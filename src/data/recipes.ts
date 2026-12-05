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
}

export const RECIPES: Readonly<Record<RecipeId, Recipe>> = {
  bun: { id: 'bun', name: '小圓麵包', type: 'bread', unlockLevel: 1, materials: { dough: 2 }, price: 20 },
  baguette: { id: 'baguette', name: '法式長棍', type: 'bread', unlockLevel: 2, materials: { dough: 2, flour: 1 }, price: 45 },
  chocoBread: { id: 'chocoBread', name: '巧克力麵包', type: 'bread', unlockLevel: 3, materials: { dough: 2, chocolate: 1 }, price: 60 },
  pineappleBun: { id: 'pineappleBun', name: '菠蘿麵包', type: 'bread', unlockLevel: 3, materials: { dough: 2, egg: 1 }, price: 65 },
  sponge: { id: 'sponge', name: '海綿蛋糕', type: 'cake', unlockLevel: 4, materials: { flour: 3 }, price: 80 },
  croissant: { id: 'croissant', name: '可頌', type: 'bread', unlockLevel: 4, materials: { dough: 2, flour: 2, egg: 1 }, price: 100 },
  chocoCake: { id: 'chocoCake', name: '巧克力蛋糕', type: 'cake', unlockLevel: 5, materials: { flour: 3, chocolate: 2 }, price: 140 },
  strawberryBread: { id: 'strawberryBread', name: '草莓麵包', type: 'bread', unlockLevel: 5, materials: { dough: 2, strawberry: 2 }, price: 115 },
  brownie: { id: 'brownie', name: '布朗尼', type: 'cake', unlockLevel: 6, materials: { flour: 2, chocolate: 3 }, price: 170 },
  strawberryCake: { id: 'strawberryCake', name: '草莓蛋糕', type: 'cake', unlockLevel: 7, materials: { flour: 2, egg: 2, strawberry: 3 }, price: 230 },
}
