import { finishBaking, finishMiniGame, gameCost, startBaking, startMiniGame, unlockedBetween } from '../core/economy'
import { setPaused } from '../core/pause'
import { getState, replaceState, setState, type GameState } from '../core/state'
import { LEVEL_GEMS } from '../data/levels'
import { MATERIALS, type MaterialId } from '../data/materials'
import { CHALLENGE, MINIGAMES, type MiniGameId } from '../data/minigames'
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
  challenge?: boolean // 挑戰模式：限時，且完成度要夠高才算成功
}

// 開啟小遊戲：扣金幣 → 遊玩 → 發放獎勵 → 結算畫面
export function playMiniGame(id: MiniGameId, challenge = false): void {
  const module = MINIGAME_MODULES[id]
  if (!module) return
  const game = MINIGAMES[id]
  playSession({
    title: challenge ? `${game.name}（困難）` : game.name,
    module,
    challenge,
    pay: (s) => startMiniGame(s, id),
    finish: (s, success) => finishMiniGame(s, id, success, Math.random, challenge),
    reward: (before, after) => `獲得 ${MATERIALS[game.material].name} ×${after.materials[game.material] - before.materials[game.material]}${dropNotice(before, after, game.material)}`,
    againLabel: `再玩一次<small>${gameCost(id)} 金幣</small>`,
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

// 困難遊戲的稀有掉落（粉鑽、魔法材料）
function dropNotice(before: GameState, after: GameState, main: MaterialId): string {
  let milestone = 0
  for (let l = before.level + 1; l <= after.level; l++) milestone += LEVEL_GEMS[l] ?? 0
  const parts: string[] = []
  if (after.gems - before.gems - milestone > 0) parts.push(`粉鑽 ×${after.gems - before.gems - milestone}`)
  for (const id of Object.keys(MATERIALS) as MaterialId[]) {
    if (id !== main && MATERIALS[id].magic && after.materials[id] > before.materials[id]) parts.push(`${MATERIALS[id].name} ×${after.materials[id] - before.materials[id]}`)
  }
  return parts.length ? `<br><b>✨ 稀有掉落：${parts.join('、')}</b>` : ''
}

// 升級時在結算畫面顯示新解鎖內容與里程碑粉鑽
export function levelUpNotice(before: GameState, after: GameState): string {
  if (after.level <= before.level) return ''
  const unlocked = unlockedBetween(before.level, after.level)
  let gems = 0
  for (let l = before.level + 1; l <= after.level; l++) gems += LEVEL_GEMS[l] ?? 0
  return `<div class="level-up">
    <b>升級了！Lv.${after.level}</b>
    ${unlocked.length ? `<p>解鎖：${unlocked.join('、')}</p>` : ''}
    ${gems ? `<p>里程碑獎勵：粉鑽 +${gems}</p>` : ''}
  </div>`
}

function playSession({ title, module, pay, finish, reward, againLabel, shortLabel, challenge }: Session): void {
  if (!pay(getState())) return

  const dialog = document.createElement('dialog')
  dialog.className = 'dialog modal'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2>${title}</h2>
      <button type="button" class="btn" data-id="close">離開</button>
    </div>
    <p data-id="hint">${module.hint}${challenge ? `<br><b>困難模式：第一次操作後限時 ${CHALLENGE.timeLimitMs / 1000} 秒，完成度要 ${CHALLENGE.minScore}% 以上才算成功。</b>` : ''}</p>
    <div data-id="stage"></div>
  `
  const find = (name: string) => dialog.querySelector<HTMLElement>(`[data-id="${name}"]`)!
  const stage = find('stage')
  const headClose = find('close') as HTMLButtonElement
  let abort: AbortController | null = null

  dialog.addEventListener('close', () => {
    setPaused(false)
    abort?.abort()
    dialog.remove()
  })

  // 遊玩中離開要二次確認；確定後以目前成績結算（只拿基本收穫），並顯示結算畫面
  const askLeave = () => {
    if (dialog.querySelector('.leave-confirm')) return
    const box = document.createElement('div')
    box.className = 'leave-confirm'
    box.setAttribute('role', 'alertdialog')
    box.innerHTML = `
      <div>
        <p><b>確定要離開嗎？</b><br>花掉的金幣不會退還，只會依目前成績結算基本收穫。</p>
        <div class="result-actions">
          <button type="button" class="btn" data-id="stay">繼續玩</button>
          <button type="button" class="btn" data-id="leave">離開並結算</button>
        </div>
      </div>`
    dialog.append(box)
    setPaused(true) // 確認期間暫停計時
    box.querySelector<HTMLButtonElement>('[data-id="stay"]')!.addEventListener('click', () => {
      box.remove()
      setPaused(false)
    })
    box.querySelector<HTMLButtonElement>('[data-id="leave"]')!.addEventListener('click', () => {
      box.remove()
      setPaused(false)
      abort?.abort()
    })
    box.querySelector<HTMLButtonElement>('[data-id="stay"]')!.focus()
  }
  find('close').addEventListener('click', () => (abort ? askLeave() : dialog.close()))
  dialog.addEventListener('cancel', (e) => {
    if (!abort) return
    e.preventDefault()
    askLeave()
  })

  const showResult = (result: MiniGameResult, before: GameState, after: GameState) => {
    const canReplay = pay(getState()) !== null
    find('hint').hidden = true
    stage.innerHTML = `
      <div class="game-result" role="status">
        <h3>${result.success ? '成功！' : '差一點！'}</h3>
        <p>完成度 ${result.score}%</p>
        <p>${reward(before, after)}、經驗 +${after.exp - before.exp}</p>
        ${levelUpNotice(before, after)}
        <div class="result-actions">
          <button type="button" class="btn" data-id="again" disabled>${canReplay ? againLabel : shortLabel}</button>
          <button type="button" class="btn" data-id="close2">關閉</button>
        </div>
      </div>
    `
    find('close2').addEventListener('click', () => dialog.close())
    const again = find('again') as HTMLButtonElement
    // 剛結束時玩家還在狂點，稍等一下才開放再來一次，避免誤觸
    if (canReplay) window.setTimeout(() => (again.disabled = false), 700)
    again.addEventListener('click', () => void round())
    headClose.hidden = true
  }

  const round = async () => {
    const paid = pay(getState())
    if (!paid) return
    replaceState(paid)
    find('hint').hidden = false
    headClose.hidden = false
    abort = new AbortController()
    const controller = abort
    let timer: number | undefined
    // 挑戰模式：玩家第一次操作後開始倒數，時間到就收工
    if (challenge) {
      const begin = () => {
        timer = window.setTimeout(() => controller.abort(), CHALLENGE.timeLimitMs)
      }
      stage.addEventListener('pointerdown', begin, { once: true, signal: controller.signal })
      stage.addEventListener('keydown', begin, { once: true, signal: controller.signal })
    }
    const raw = await module.start({ root: stage, signal: controller.signal })
    window.clearTimeout(timer)
    abort = null
    const result = challenge ? { ...raw, success: raw.success && raw.score >= CHALLENGE.minScore } : raw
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
