import './style.css'
import { installPause } from './core/pause'
import { loadGame, saveGame } from './core/save'
import { getState, replaceState, subscribe } from './core/state'
import { mountIsland } from './scenes/island'
import { initDevMode } from './ui/dev'
import { initSound } from './ui/sound'
import { initLeaveGuard } from './ui/leaveGuard'
import { initSettings } from './ui/settings'

const SAVE_DEBOUNCE_MS = 1000

installPause()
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

mountIsland(document.querySelector<HTMLDivElement>('#app')!)
initSettings()
initSound()
initDevMode()
initLeaveGuard()
