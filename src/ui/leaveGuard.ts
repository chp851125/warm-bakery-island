import { setPaused } from '../core/pause'
import { confirmDialog } from './confirm'

// 按瀏覽器「上一頁」時先確認是否離開遊戲：多墊一層歷史，按上一頁會停在原頁並跳出確認
export function initLeaveGuard(): void {
  history.pushState({ guard: true }, '')
  let asking = false
  window.addEventListener('popstate', async () => {
    if (asking) return
    asking = true
    history.pushState({ guard: true }, '') // 先補回，留在遊戲裡
    setPaused(true)
    const leave = await confirmDialog('確定要離開遊戲嗎？', '離開', '留在遊戲')
    setPaused(false)
    asking = false
    if (leave) history.go(-2) // 退過補回的與墊的兩層，真正回到上一頁
  })
}
