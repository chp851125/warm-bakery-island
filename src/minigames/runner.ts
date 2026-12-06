import { finishBaking, finishMiniGame, startBaking, startMiniGame, unlockedBetween } from '../core/economy'
import { getState, replaceState, setState, type GameState } from '../core/state'
import { MATERIALS } from '../data/materials'
import { MINIGAMES, type MiniGameId } from '../data/minigames'
import { RECIPES, type RecipeId } from '../data/recipes'
import { baking } from './baking'
import { MINIGAME_MODULES } from './index'
import type { MiniGameModule, MiniGameResult } from './types'

interface Session {
  title: string
  module: MiniGameModule
  pay: (s: GameState) => GameState | null // 開局扣金幣或材料，不足回傳 null
  finish: (s: GameState, success: boolean) => GameState
  reward: (before: GameState, after: GameState) => string
  againLabel: string
  shortLabel: string // 無法再玩一次時的按鈕文字
}

// 開啟小遊戲：扣金幣 → 遊玩 → 發放獎勵 → 結算畫面
export function playMiniGame(id: MiniGameId): void {
  const module = MINIGAME_MODULES[id]
  if (!module) return
  const game = MINIGAMES[id]
  playSession({
    title: game.name,
    module,
    pay: (s) => startMiniGame(s, id),
    finish: (s, success) => finishMiniGame(s, id, success),
    reward: (before, after) => `獲得 ${MATERIALS[game.material].name} ×${after.materials[game.material] - before.materials[game.material]}`,
    againLabel: `再玩一次（${game.cost} 金幣）`,
    shortLabel: '金幣不足',
  })
}

// 火山烘焙：扣材料 → 控溫 → 出爐
export function playBaking(id: RecipeId): void {
  const recipe = RECIPES[id]
  playSession({
    title: `烘焙${recipe.name}`,
    module: baking,
    pay: (s) => startBaking(s, id),
    finish: (s, success) => finishBaking(s, id, success),
    reward: (before, after) => `獲得 ${recipe.name} ×${after.products[id] - before.products[id]}`,
    againLabel: '再烤一爐',
    shortLabel: '材料不足',
  })
}

// 升級時在結算畫面顯示新解鎖內容與里程碑粉鑽
export function levelUpNotice(before: GameState, after: GameState): string {
  if (after.level <= before.level) return ''
  const unlocked = unlockedBetween(before.level, after.level)
  const gems = after.gems - before.gems
  return `<div class="level-up">
    <b>升級了！Lv.${after.level}</b>
    ${unlocked.length ? `<p>解鎖：${unlocked.join('、')}</p>` : ''}
    ${gems ? `<p>里程碑獎勵：粉鑽 +${gems}</p>` : ''}
  </div>`
}

function playSession({ title, module, pay, finish, reward, againLabel, shortLabel }: Session): void {
  if (!pay(getState())) return

  const dialog = document.createElement('dialog')
  dialog.className = 'dialog modal'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2>${title}</h2>
      <button type="button" class="btn" data-id="close">離開</button>
    </div>
    <p data-id="hint">${module.hint}（中途離開算失敗）</p>
    <div data-id="stage"></div>
  `
  const find = (name: string) => dialog.querySelector<HTMLElement>(`[data-id="${name}"]`)!
  const stage = find('stage')
  let abort: AbortController | null = null

  dialog.addEventListener('close', () => {
    abort?.abort()
    dialog.remove()
  })
  find('close').addEventListener('click', () => dialog.close())

  const showResult = (result: MiniGameResult, before: GameState, after: GameState) => {
    const canReplay = pay(getState()) !== null
    find('hint').hidden = true
    stage.innerHTML = `
      <div class="game-result" role="status">
        <h3>${result.success ? '成功！' : '差一點！'}</h3>
        <p>完成度 ${result.score}%</p>
        <p>${reward(before, after)}、經驗 +${after.exp - before.exp}</p>
        ${levelUpNotice(before, after)}
        <button type="button" class="btn" data-id="again"${canReplay ? '' : ' disabled'}>${canReplay ? againLabel : shortLabel}</button>
      </div>
    `
    find('again').addEventListener('click', () => void round())
  }

  const round = async () => {
    const paid = pay(getState())
    if (!paid) return
    replaceState(paid)
    find('hint').hidden = false
    abort = new AbortController()
    const result = await module.start({ root: stage, signal: abort.signal })
    abort = null
    const before = getState()
    setState((s) => finish(s, result.success))
    const after = getState()
    if (dialog.isConnected && dialog.open) {
      showResult(result, before, after)
    }
  }

  document.body.append(dialog)
  dialog.showModal()
  void round()
}
