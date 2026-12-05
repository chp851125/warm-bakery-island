export type MaterialId = 'dough' | 'flour' | 'chocolate' | 'egg' | 'strawberry'

export interface Material {
  id: MaterialId
  name: string
}

export const MATERIALS: Readonly<Record<MaterialId, Material>> = {
  dough: { id: 'dough', name: '麵團' },
  flour: { id: 'flour', name: '麵粉' },
  chocolate: { id: 'chocolate', name: '巧克力' },
  egg: { id: 'egg', name: '雞蛋' },
  strawberry: { id: 'strawberry', name: '草莓' },
}
