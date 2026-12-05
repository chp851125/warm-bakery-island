import { canCraft, isRecipeUnlocked } from '../core/economy'
import type { GameState } from '../core/state'
import { MATERIALS, type MaterialId } from '../data/materials'
import { MINIGAMES, type MiniGame } from '../data/minigames'
import { RECIPES, type RecipeId } from '../data/recipes'
import { MINIGAME_MODULES } from '../minigames'

// tag 為純文字時包成標籤，按鈕則直接放入
function row(name: string, detail: string, tag: string, locked = false): string {
  const side = tag.startsWith('<button') ? tag : `<span class="tag">${tag}</span>`
  return `<li class="row${locked ? ' is-locked' : ''}"><div><b>${name}</b><small>${detail}</small></div>${side}</li>`
}

function list(rows: string[], note = ''): string {
  return `${note ? `<p>${note}</p>` : ''}<ul class="list">${rows.join('')}</ul>`
}

function recipeMaterials(materials: Partial<Record<MaterialId, number>>): string {
  return (Object.entries(materials) as [MaterialId, number][])
    .map(([id, n]) => `${MATERIALS[id].name} ×${n}`)
    .join('、')
}

function playButton(s: GameState, g: MiniGame): string {
  const poor = s.coins < g.cost
  return `<button type="button" class="btn" data-game="${g.id}"${poor ? ' disabled' : ''}>${poor ? '金幣不足' : '開始'}</button>`
}

export function workshopPanel(s: GameState): string {
  return list(
    Object.values(MINIGAMES).map((g) => {
      const locked = s.level < g.unlockLevel
      const detail = `花費 ${g.cost} 金幣，取得${MATERIALS[g.material].name}`
      if (locked) return row(g.name, detail, `Lv.${g.unlockLevel} 解鎖`, true)
      return row(g.name, detail, MINIGAME_MODULES[g.id] ? playButton(s, g) : '即將開放')
    }),
    '玩小遊戲收集烘焙材料。',
  )
}

function bakeButton(s: GameState, id: RecipeId): string {
  const short = !canCraft(s, id)
  return `<button type="button" class="btn" data-recipe="${id}"${short ? ' disabled' : ''}>${short ? '材料不足' : '烘焙'}</button>`
}

export function ovenPanel(s: GameState): string {
  return list(
    Object.values(RECIPES).map((r) => {
      const locked = !isRecipeUnlocked(s, r.id)
      return row(r.name, recipeMaterials(r.materials), locked ? `Lv.${r.unlockLevel} 解鎖` : bakeButton(s, r.id), locked)
    }),
    '用材料在火山烤爐烘焙成品，控溫成功可以多烤一些。',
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
