import { isRecipeUnlocked } from '../core/economy'
import type { GameState } from '../core/state'
import { MATERIALS, type MaterialId } from '../data/materials'
import { MINIGAMES } from '../data/minigames'
import { RECIPES } from '../data/recipes'

function row(name: string, detail: string, tag: string, locked = false): string {
  return `<li class="row${locked ? ' is-locked' : ''}"><div><b>${name}</b><small>${detail}</small></div><span class="tag">${tag}</span></li>`
}

function list(rows: string[], note = ''): string {
  return `${note ? `<p>${note}</p>` : ''}<ul class="list">${rows.join('')}</ul>`
}

function recipeMaterials(materials: Partial<Record<MaterialId, number>>): string {
  return (Object.entries(materials) as [MaterialId, number][])
    .map(([id, n]) => `${MATERIALS[id].name} ×${n}`)
    .join('、')
}

export function workshopPanel(s: GameState): string {
  return list(
    Object.values(MINIGAMES).map((g) => {
      const locked = s.level < g.unlockLevel
      return row(g.name, `花費 ${g.cost} 金幣，取得${MATERIALS[g.material].name}`, locked ? `Lv.${g.unlockLevel} 解鎖` : '即將開放', locked)
    }),
    '玩小遊戲收集烘焙材料。',
  )
}

export function ovenPanel(s: GameState): string {
  return list(
    Object.values(RECIPES).map((r) => {
      const locked = !isRecipeUnlocked(s, r.id)
      return row(r.name, recipeMaterials(r.materials), locked ? `Lv.${r.unlockLevel} 解鎖` : '即將開放', locked)
    }),
    '用材料在火山烤爐烘焙成品。',
  )
}

export function shopPanel(s: GameState): string {
  return list(
    Object.values(RECIPES)
      .filter((r) => isRecipeUnlocked(s, r.id))
      .map((r) => row(r.name, `售價 ${r.price} 金幣`, `庫存 ${s.products[r.id]}`)),
    '販售功能即將開放。',
  )
}

export function storagePanel(s: GameState): string {
  const materials = Object.values(MATERIALS).map((m) => row(m.name, '材料', `×${s.materials[m.id]}`))
  const products = Object.values(RECIPES)
    .filter((r) => s.products[r.id] > 0)
    .map((r) => row(r.name, '成品', `×${s.products[r.id]}`))
  return `<h3>材料</h3>${list(materials)}<h3>成品</h3>${products.length ? list(products) : '<p>還沒有成品。</p>'}`
}
