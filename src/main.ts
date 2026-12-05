import './style.css'
import { addCoins, addExp, addMaterial } from './core/economy'
import { MATERIALS } from './data/materials'
import { RECIPES } from './data/recipes'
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
    <p id="status" style="white-space: pre-line"></p>
    <button type="button" class="btn" id="add-coins">+10 金幣</button>
    <button type="button" class="btn" id="add-exp">+20 經驗</button>
    <button type="button" class="btn" id="add-materials">+1 全部材料</button>
  </main>
`

// 臨時驗證畫面，Step 4 移除
const statusText = document.querySelector<HTMLParagraphElement>('#status')!
const renderStatus = () => {
  const s = getState()
  statusText.textContent = [
    `金幣：${s.coins}　等級：${s.level}　經驗：${s.exp}`,
    Object.values(MATERIALS).map((m) => `${m.name} ${s.materials[m.id]}`).join('、'),
    Object.values(RECIPES).map((r) => `${r.name} ${s.products[r.id]}`).join('、'),
  ].join('\n')
}
subscribe(renderStatus)
renderStatus()
document.querySelector('#add-coins')!.addEventListener('click', () => {
  setState((s) => addCoins(s, 10))
})
document.querySelector('#add-exp')!.addEventListener('click', () => {
  setState((s) => addExp(s, 20))
})
document.querySelector('#add-materials')!.addEventListener('click', () => {
  setState((s) => Object.values(MATERIALS).reduce((acc, m) => addMaterial(acc, m.id, 1), s))
})

initSettings()
