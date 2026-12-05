import './style.css'
import { loadGame, readSavedAt, saveGame } from './core/save'
import { getState, replaceState, subscribe } from './core/state'
import { mountIsland } from './scenes/island'
import { initDevMode } from './ui/dev'
import { settleOffline } from './ui/offline'
import { initSettings } from './ui/settings'

const SAVE_DEBOUNCE_MS = 1000

const savedAt = readSavedAt()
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

// 切到背景也算離開：回到畫面時結算這段時間
let hiddenAt: number | undefined
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    hiddenAt = Date.now()
    saveNow()
  } else if (hiddenAt !== undefined) {
    settleOffline(hiddenAt)
    hiddenAt = undefined
  }
})
window.addEventListener('pagehide', saveNow)

mountIsland(document.querySelector<HTMLDivElement>('#app')!)
initSettings()
initDevMode()
if (savedAt !== null) settleOffline(savedAt)
