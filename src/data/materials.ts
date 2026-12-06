export type MaterialId = 'dough' | 'flour' | 'chocolate' | 'egg' | 'strawberry' | 'milk' | 'honey' | 'butter'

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
  milk: { id: 'milk', name: '牛奶' },
  honey: { id: 'honey', name: '蜂蜜' },
  butter: { id: 'butter', name: '奶油' },
}
