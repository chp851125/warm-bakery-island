export type MaterialId = 'dough' | 'flour' | 'chocolate' | 'egg' | 'strawberry' | 'milk' | 'honey' | 'butter' | 'apple' | 'lemon' | 'peach' | 'cherry' | 'blueberry' | 'grape' | 'marshmallow' | 'sugar' | 'rainbow' | 'stardust' | 'moonlight'

export interface Material {
  id: MaterialId
  name: string
  magic?: boolean // 魔法材料：只能在粉鑽商店購買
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
  apple: { id: 'apple', name: '蘋果' },
  lemon: { id: 'lemon', name: '檸檬' },
  peach: { id: 'peach', name: '蜜桃' },
  cherry: { id: 'cherry', name: '櫻桃' },
  blueberry: { id: 'blueberry', name: '藍莓' },
  grape: { id: 'grape', name: '葡萄' },
  marshmallow: { id: 'marshmallow', name: '棉花糖' },
  sugar: { id: 'sugar', name: '糖霜' },
  rainbow: { id: 'rainbow', name: '彩虹碎片', magic: true },
  stardust: { id: 'stardust', name: '星光粉', magic: true },
  moonlight: { id: 'moonlight', name: '月光露', magic: true },
}
