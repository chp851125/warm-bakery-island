import type { MaterialId } from './materials'

export type RecipeId = 'bun' | 'baguette' | 'chocoBread' | 'sponge' | 'chocoCake' | 'brownie'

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
  sponge: { id: 'sponge', name: '海綿蛋糕', type: 'cake', unlockLevel: 4, materials: { flour: 3 }, price: 80 },
  chocoCake: { id: 'chocoCake', name: '巧克力蛋糕', type: 'cake', unlockLevel: 5, materials: { flour: 3, chocolate: 2 }, price: 140 },
  brownie: { id: 'brownie', name: '布朗尼', type: 'cake', unlockLevel: 6, materials: { flour: 2, chocolate: 3 }, price: 170 },
}
