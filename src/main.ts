import './style.css'
import { loadGame, saveGame } from './core/save'
import { getState, replaceState, setState, subscribe } from './core/state'
import { initSettings } from './ui/settings'

const SAVE_DEBOUNCE_MS = 1000

replaceState(loadGame())

let saveTimer: number | undefined
subscribe(() => {
  clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => saveGame(getState()), SAVE_DEBOUNCE_MS)
})

function saveNow(): void {
  clearTimeout(saveTimer)
  saveGame(getState())
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') saveNow()
})
window.addEventListener('pagehide', saveNow)

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <main class="title-screen">
    <h1>暖暖烘焙島</h1>
    <p>建置中</p>
    <p id="coins"></p>
    <button type="button" class="btn" id="add-coins">+10 金幣</button>
  </main>
`

// 臨時驗證用的金幣顯示與按鈕，Step 4 移除
const coinsText = document.querySelector<HTMLParagraphElement>('#coins')!
const renderCoins = () => {
  coinsText.textContent = `金幣：${getState().coins}`
}
subscribe(renderCoins)
renderCoins()
document.querySelector('#add-coins')!.addEventListener('click', () => {
  setState((s) => ({ ...s, coins: s.coins + 10 }))
})

initSettings()
