import { createDefaultState, getState, normalizeState, replaceState, type GameState } from './state'

export const SAVE_KEY = 'warm-bakery-island-save'
export const CURRENT_VERSION = 1

interface SaveFile {
  version: number
  savedAt: number
  state: GameState
}

type ParseResult = { ok: true; state: GameState } | { ok: false; error: string }

const INVALID = '代碼無效'

// 版本遷移表：key 是舊版本號，函式把該版本的存檔轉成下一版
const migrations: Record<number, (old: any) => any> = {}

function migrate(file: any): any {
  let result = file
  for (let v: number = file.version; v < CURRENT_VERSION; v++) {
    result = migrations[v]?.(result) ?? result
  }
  return { ...result, version: CURRENT_VERSION }
}

function parseSave(json: string): ParseResult {
  try {
    const file = JSON.parse(json)
    if (!Number.isInteger(file?.version) || file.version < 1) return { ok: false, error: INVALID }
    if (file.version > CURRENT_VERSION) return { ok: false, error: '存檔版本過新' }
    const { state } = migrate(file)
    if (typeof state !== 'object' || state === null) return { ok: false, error: INVALID }
    return { ok: true, state: normalizeState(state) }
  } catch {
    return { ok: false, error: INVALID }
  }
}

function serialize(state: GameState): string {
  const file: SaveFile = { version: CURRENT_VERSION, savedAt: Date.now(), state }
  return JSON.stringify(file)
}

export function loadGame(): GameState {
  try {
    const json = localStorage.getItem(SAVE_KEY)
    if (json !== null) {
      const result = parseSave(json)
      if (result.ok) return result.state
    }
  } catch {
    // 無痕模式等情況無法存取，改用預設狀態
  }
  return createDefaultState()
}

// 自動儲存開關：預設開；只有明確關閉時才寫入 'off'
const AUTOSAVE_KEY = 'warm-bakery-island-autosave'

export function isAutoSave(): boolean {
  try {
    return localStorage.getItem(AUTOSAVE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function setAutoSave(on: boolean): void {
  try {
    if (on) localStorage.removeItem(AUTOSAVE_KEY)
    else localStorage.setItem(AUTOSAVE_KEY, 'off')
  } catch {
    // 靜默忽略
  }
}

export function saveGame(state: GameState): void {
  if (!isAutoSave()) return
  try {
    localStorage.setItem(SAVE_KEY, serialize(state))
  } catch {
    // 靜默忽略
  }
}

export function clearSave(): void {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    // 靜默忽略
  }
}

export function exportCode(): string {
  const bytes = new TextEncoder().encode(serialize(getState()))
  return btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
}

export function importCode(code: string): { ok: boolean; error?: string } {
  let json: string
  try {
    const bytes = Uint8Array.from(atob(code.trim()), (c) => c.charCodeAt(0))
    json = new TextDecoder().decode(bytes)
  } catch {
    return { ok: false, error: INVALID }
  }
  const result = parseSave(json)
  if (!result.ok) return result
  replaceState(result.state)
  saveGame(result.state)
  return { ok: true }
}
