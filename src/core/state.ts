export interface GameState {
  coins: number
  gems: number
  level: number
  exp: number
}

export function createDefaultState(): GameState {
  return { coins: 100, gems: 0, level: 1, exp: 0 }
}

type Listener = (state: GameState) => void

let state = createDefaultState()
const listeners = new Set<Listener>()

export function getState(): GameState {
  return state
}

export function replaceState(next: GameState): void {
  state = next
  listeners.forEach((fn) => fn(state))
}

export function setState(updater: (s: GameState) => GameState): void {
  replaceState(updater(state))
}

export function subscribe(fn: Listener): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
