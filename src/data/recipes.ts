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
  | 'milkToast'
  | 'pudding'
  | 'honeyBread'
  | 'honeyCake'
  | 'berryMilkCake'
  | 'festivalCake'
  | 'butterCookie'
  | 'butterRoll'
  | 'butterToast'
  | 'butterCake'
  | 'honeyCroissant'
  | 'rainbowBun'
  | 'starCookie'
  | 'moonCake'
  | 'appleBread'
  | 'applePie'
  | 'lemonCookie'
  | 'lemonCake'
  | 'peachTart'
  | 'peachCream'
  | 'fruitTart'
  | 'dreamCake'
  | 'honeyPudding'
  | 'strawberryTart'
  | 'honeyToast'
  | 'appleCake'
  | 'lemonTart'
  | 'peachToast'
  | 'stardustBun'
  | 'rainbowCake'
  | 'moonCroissant'
  | 'butterChocoRoll'
  | 'cherryBread'
  | 'cherryCookie'
  | 'cherryTart'
  | 'cherryCake'
  | 'blueberryMuffin'
  | 'blueberryToast'
  | 'blueberryRoll'
  | 'blueberryCake'
  | 'berryParfait'
  | 'orchardCake'
  | 'grapeBun'
  | 'grapeScone'
  | 'grapeTart'
  | 'grapeCake'
  | 'grapeJelly'
  | 'marshmallowCookie'
  | 'cloudBun'
  | 'sugarDonut'
  | 'sugarCookie'
  | 'cottonCake'
  | 'skyCake'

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
  milkToast: { id: 'milkToast', name: '牛奶吐司', type: 'bread', unlockLevel: 4, materials: { dough: 2, milk: 1 }, price: 85, intro: '奶香柔軟，撕開來會牽絲。' },
  pudding: { id: 'pudding', name: '焦糖布丁', type: 'cake', unlockLevel: 6, materials: { egg: 2, milk: 2 }, price: 160, intro: '湯匙一碰就ㄉㄨㄞㄉㄨㄞ。' },
  honeyBread: { id: 'honeyBread', name: '蜂蜜麵包', type: 'bread', unlockLevel: 8, materials: { dough: 3, honey: 2 }, price: 210, intro: '刷上亮晶晶的蜂蜜。' },
  honeyCake: { id: 'honeyCake', name: '蜂蜜蛋糕', type: 'cake', unlockLevel: 9, materials: { flour: 3, egg: 2, honey: 2 }, price: 280, intro: '金黃綿密，甜得剛剛好。' },
  berryMilkCake: { id: 'berryMilkCake', name: '草莓鮮奶油蛋糕', type: 'cake', unlockLevel: 11, materials: { flour: 3, egg: 2, milk: 2, strawberry: 3 }, price: 380, intro: '雪白奶油配上紅草莓。' },
  festivalCake: { id: 'festivalCake', name: '島嶼慶典蛋糕', type: 'cake', unlockLevel: 13, materials: { flour: 4, egg: 3, chocolate: 3, milk: 2, honey: 3 }, price: 560, intro: '集合各島風味的夢幻大蛋糕。' },
  butterCookie: { id: 'butterCookie', name: '奶油餅乾', type: 'bread', unlockLevel: 8, materials: { flour: 2, butter: 1 }, price: 150, intro: '酥酥脆脆，奶香滿滿的小點心。' },
  butterRoll: { id: 'butterRoll', name: '奶油捲', type: 'bread', unlockLevel: 9, materials: { dough: 2, butter: 2 }, price: 190, intro: '一圈圈捲起來，中間夾著奶油。' },
  butterToast: { id: 'butterToast', name: '奶油厚片吐司', type: 'bread', unlockLevel: 10, materials: { dough: 3, butter: 2, milk: 1 }, price: 240, intro: '厚厚一片，奶油融在表面。' },
  butterCake: { id: 'butterCake', name: '奶油磅蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 3, egg: 2, butter: 3 }, price: 330, intro: '紮實濃郁的經典磅蛋糕。' },
  honeyCroissant: { id: 'honeyCroissant', name: '蜂蜜可頌', type: 'bread', unlockLevel: 12, materials: { dough: 2, flour: 2, butter: 2, honey: 1 }, price: 300, intro: '層層酥皮淋上金黃蜂蜜。' },
  rainbowBun: { id: 'rainbowBun', name: '彩虹麵包', type: 'bread', unlockLevel: 6, materials: { dough: 2, rainbow: 1 }, price: 190, intro: '七彩條紋，咬一口心情都變好。' },
  starCookie: { id: 'starCookie', name: '星星餅乾', type: 'bread', unlockLevel: 8, materials: { flour: 2, stardust: 1 }, price: 260, intro: '撒滿星光粉，在嘴裡閃閃發亮。' },
  moonCake: { id: 'moonCake', name: '月光蛋糕', type: 'cake', unlockLevel: 10, materials: { flour: 3, egg: 2, moonlight: 2 }, price: 420, intro: '淡淡的藍白色，像月亮一樣安靜。' },
  dreamCake: { id: 'dreamCake', name: '夢幻三魔法蛋糕', type: 'cake', unlockLevel: 14, materials: { flour: 3, egg: 2, rainbow: 2, stardust: 2, moonlight: 1 }, price: 760, intro: '彩虹、星光與月光的夢幻合體。' },
  honeyPudding: { id: 'honeyPudding', name: '蜂蜜布丁', type: 'cake', unlockLevel: 10, materials: { egg: 2, milk: 2, honey: 1 }, price: 280, intro: '淋上金黃蜂蜜，甜度剛剛好。' },
  strawberryTart: { id: 'strawberryTart', name: '草莓塔', type: 'cake', unlockLevel: 9, materials: { flour: 2, butter: 1, strawberry: 3 }, price: 290, intro: '酥脆塔皮上堆滿草莓。' },
  honeyToast: { id: 'honeyToast', name: '蜂蜜吐司', type: 'bread', unlockLevel: 9, materials: { dough: 2, honey: 1, milk: 1 }, price: 190, intro: '切成方塊的蜜糖吐司。' },
  appleCake: { id: 'appleCake', name: '蘋果蛋糕', type: 'cake', unlockLevel: 11, materials: { flour: 3, egg: 1, apple: 3 }, price: 380, intro: '每一口都有蘋果丁。' },
  lemonTart: { id: 'lemonTart', name: '檸檬塔', type: 'cake', unlockLevel: 11, materials: { flour: 2, butter: 2, lemon: 3 }, price: 400, intro: '酸酸甜甜，吃完精神百倍。' },
  peachToast: { id: 'peachToast', name: '蜜桃吐司', type: 'bread', unlockLevel: 12, materials: { dough: 2, milk: 1, peach: 2 }, price: 330, intro: '夾著軟綿綿的蜜桃片。' },
  stardustBun: { id: 'stardustBun', name: '星塵麵包', type: 'bread', unlockLevel: 13, materials: { dough: 3, stardust: 1, butter: 1 }, price: 480, intro: '撒了星塵，夜裡會微微發亮。' },
  rainbowCake: { id: 'rainbowCake', name: '彩虹蛋糕', type: 'cake', unlockLevel: 13, materials: { flour: 3, egg: 2, rainbow: 1, strawberry: 1 }, price: 560, intro: '切開來是七彩的層次。' },
  moonCroissant: { id: 'moonCroissant', name: '月光可頌', type: 'bread', unlockLevel: 14, materials: { dough: 2, flour: 2, butter: 1, moonlight: 1 }, price: 600, intro: '彎彎的像一鉤小月亮。' },
  butterChocoRoll: { id: 'butterChocoRoll', name: '巧克力奶油捲', type: 'bread', unlockLevel: 8, materials: { dough: 2, chocolate: 1, butter: 1 }, price: 240, intro: '捲進去的巧克力一咬就流出來。' },
  cherryBread: { id: 'cherryBread', name: '櫻桃麵包', type: 'bread', unlockLevel: 9, materials: { dough: 2, cherry: 2 }, price: 230, intro: '麵包頂端坐著一顆紅櫻桃。' },
  cherryCookie: { id: 'cherryCookie', name: '櫻桃餅乾', type: 'bread', unlockLevel: 9, materials: { flour: 2, butter: 1, cherry: 1 }, price: 250, intro: '中間嵌著一顆櫻桃的奶油餅乾。' },
  cherryTart: { id: 'cherryTart', name: '櫻桃塔', type: 'cake', unlockLevel: 10, materials: { flour: 2, butter: 2, cherry: 3 }, price: 350, intro: '塔上排滿亮晶晶的櫻桃。' },
  cherryCake: { id: 'cherryCake', name: '櫻桃蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 3, egg: 2, cherry: 3 }, price: 420, intro: '蛋糕上的櫻桃是主角。' },
  blueberryMuffin: { id: 'blueberryMuffin', name: '藍莓瑪芬', type: 'bread', unlockLevel: 7, materials: { flour: 2, egg: 1, blueberry: 2 }, price: 200, intro: '一咬就爆出藍莓果汁。' },
  blueberryToast: { id: 'blueberryToast', name: '藍莓吐司', type: 'bread', unlockLevel: 7, materials: { dough: 2, milk: 1, blueberry: 2 }, price: 185, intro: '抹滿藍莓醬的軟綿吐司。' },
  blueberryRoll: { id: 'blueberryRoll', name: '藍莓果醬捲', type: 'bread', unlockLevel: 8, materials: { dough: 2, butter: 1, blueberry: 2 }, price: 235, intro: '捲了好幾圈的藍莓醬。' },
  blueberryCake: { id: 'blueberryCake', name: '藍莓蛋糕', type: 'cake', unlockLevel: 9, materials: { flour: 3, egg: 2, blueberry: 3 }, price: 310, intro: '紫藍色的果醬夾心蛋糕。' },
  berryParfait: { id: 'berryParfait', name: '雙莓鮮奶油蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 2, milk: 2, strawberry: 2, blueberry: 2 }, price: 430, intro: '草莓與藍莓一起裝飾。' },
  orchardCake: { id: 'orchardCake', name: '果園豐收蛋糕', type: 'cake', unlockLevel: 15, materials: { flour: 3, egg: 2, cherry: 1, blueberry: 1, apple: 1, peach: 1 }, price: 640, intro: '把果園的收穫全放上去。' },
  grapeBun: { id: 'grapeBun', name: '葡萄麵包', type: 'bread', unlockLevel: 9, materials: { dough: 2, grape: 2 }, price: 225, intro: '麵包裡藏著一顆顆多汁的葡萄。' },
  grapeScone: { id: 'grapeScone', name: '葡萄司康', type: 'bread', unlockLevel: 9, materials: { flour: 2, butter: 1, grape: 1 }, price: 245, intro: '外酥內軟，葡萄甜甜的。' },
  grapeTart: { id: 'grapeTart', name: '葡萄塔', type: 'cake', unlockLevel: 10, materials: { flour: 2, butter: 2, grape: 3 }, price: 345, intro: '塔上排滿紫色的葡萄。' },
  grapeCake: { id: 'grapeCake', name: '葡萄鮮奶蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 2, egg: 2, milk: 1, grape: 3 }, price: 425, intro: '白白的鮮奶油上點綴著葡萄。' },
  grapeJelly: { id: 'grapeJelly', name: '葡萄果凍杯', type: 'cake', unlockLevel: 13, materials: { milk: 2, honey: 1, grape: 3 }, price: 410, intro: 'Q 彈的葡萄果凍，閃閃發亮。' },
  marshmallowCookie: { id: 'marshmallowCookie', name: '棉花糖餅乾', type: 'bread', unlockLevel: 10, materials: { flour: 2, butter: 1, marshmallow: 2 }, price: 270, intro: '中間夾著軟綿綿的棉花糖。' },
  cloudBun: { id: 'cloudBun', name: '雲朵麵包', type: 'bread', unlockLevel: 10, materials: { dough: 2, milk: 1, marshmallow: 2 }, price: 255, intro: '白白胖胖，像飄在天上的雲。' },
  sugarDonut: { id: 'sugarDonut', name: '糖霜甜甜圈', type: 'bread', unlockLevel: 11, materials: { dough: 3, egg: 1, sugar: 2 }, price: 300, intro: '淋滿亮晶晶的糖霜。' },
  sugarCookie: { id: 'sugarCookie', name: '糖霜餅乾', type: 'bread', unlockLevel: 11, materials: { flour: 2, butter: 1, sugar: 2 }, price: 290, intro: '表面畫著可愛的糖霜圖案。' },
  cottonCake: { id: 'cottonCake', name: '棉花糖蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 3, egg: 2, marshmallow: 3 }, price: 430, intro: '軟綿綿的雲朵蛋糕。' },
  skyCake: { id: 'skyCake', name: '雲端夢幻蛋糕', type: 'cake', unlockLevel: 15, materials: { flour: 3, egg: 2, milk: 1, marshmallow: 2, sugar: 2 }, price: 700, intro: '把雲朵島的甜蜜全部疊起來。' },
  appleBread: { id: 'appleBread', name: '蘋果麵包', type: 'bread', unlockLevel: 8, materials: { dough: 2, apple: 2 }, price: 200, intro: '包著肉桂蘋果丁的暖心麵包。' },
  lemonCookie: { id: 'lemonCookie', name: '檸檬餅乾', type: 'bread', unlockLevel: 8, materials: { flour: 2, butter: 1, lemon: 1 }, price: 230, intro: '清爽酸香，一口接一口。' },
  applePie: { id: 'applePie', name: '蘋果派', type: 'cake', unlockLevel: 9, materials: { flour: 2, butter: 1, apple: 3 }, price: 290, intro: '格子酥皮下滿滿的蘋果內餡。' },
  peachTart: { id: 'peachTart', name: '蜜桃塔', type: 'cake', unlockLevel: 10, materials: { flour: 2, butter: 2, peach: 2 }, price: 330, intro: '酥脆塔皮托著粉嫩蜜桃。' },
  lemonCake: { id: 'lemonCake', name: '檸檬蛋糕', type: 'cake', unlockLevel: 11, materials: { flour: 3, egg: 2, lemon: 2 }, price: 360, intro: '淋上檸檬糖霜，像小太陽。' },
  peachCream: { id: 'peachCream', name: '蜜桃鮮奶油蛋糕', type: 'cake', unlockLevel: 12, materials: { flour: 3, egg: 2, milk: 2, peach: 3 }, price: 450, intro: '雲朵般的鮮奶油搭配多汁蜜桃。' },
  fruitTart: { id: 'fruitTart', name: '繽紛水果塔', type: 'cake', unlockLevel: 14, materials: { flour: 2, butter: 2, apple: 1, lemon: 1, peach: 1 }, price: 520, intro: '三種水果排成一朵花。' },
}
