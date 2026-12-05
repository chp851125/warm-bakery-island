import { sellOffline } from '../core/economy'
import { saveGame } from '../core/save'
import { getState, replaceState } from '../core/state'
import { openModal } from './modal'

// 結算離線販售並立即存檔，避免重新整理後重複結算
export function settleOffline(since: number): void {
  const { state, sold, coins } = sellOffline(getState(), Date.now() - since)
  if (!sold) return
  replaceState(state)
  saveGame(state)
  // 已有彈窗（例如小遊戲進行中）時不打斷
  if (document.querySelector('dialog[open]')) return
  openModal('歡迎回來', () => `<p>你不在的時候，麵包小舖賣出了 ${sold} 個成品，獲得 ${coins} 金幣！</p>`)
}
