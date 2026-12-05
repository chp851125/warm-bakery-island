import { finishMiniGame, startMiniGame } from '../core/economy'
import { getState, replaceState, setState } from '../core/state'
import { MATERIALS } from '../data/materials'
import { MINIGAMES, type MiniGameId } from '../data/minigames'
import { MINIGAME_MODULES } from './index'
import type { MiniGameResult } from './types'

// 開啟小遊戲：扣金幣 → 遊玩 → 發放獎勵 → 結算畫面
export function playMiniGame(id: MiniGameId): void {
  const module = MINIGAME_MODULES[id]
  if (!module || !startMiniGame(getState(), id)) return
  const game = MINIGAMES[id]

  const dialog = document.createElement('dialog')
  dialog.className = 'dialog modal'
  dialog.setAttribute('aria-label', game.name)
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2>${game.name}</h2>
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

  const showResult = (result: MiniGameResult, amount: number, exp: number) => {
    const canReplay = startMiniGame(getState(), id) !== null
    find('hint').hidden = true
    stage.innerHTML = `
      <div class="game-result" role="status">
        <h3>${result.success ? '成功！' : '差一點！'}</h3>
        <p>完成度 ${result.score}%</p>
        <p>獲得 ${MATERIALS[game.material].name} ×${amount}、經驗 +${exp}</p>
        <button type="button" class="btn" data-id="again"${canReplay ? '' : ' disabled'}>${canReplay ? `再玩一次（${game.cost} 金幣）` : '金幣不足'}</button>
      </div>
    `
    find('again').addEventListener('click', () => void round())
  }

  const round = async () => {
    const paid = startMiniGame(getState(), id)
    if (!paid) return
    replaceState(paid)
    find('hint').hidden = false
    abort = new AbortController()
    const result = await module.start({ root: stage, signal: abort.signal })
    abort = null
    const before = getState()
    setState((s) => finishMiniGame(s, id, result.success))
    const after = getState()
    if (dialog.isConnected && dialog.open) {
      showResult(result, after.materials[game.material] - before.materials[game.material], after.exp - before.exp)
    }
  }

  document.body.append(dialog)
  dialog.showModal()
  void round()
}
