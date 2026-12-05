export interface MiniGameResult {
  success: boolean
  score: number // 0–100
}

export interface MiniGameConfig {
  root: HTMLElement // 遊戲畫面容器
  signal: AbortSignal // 中途放棄時觸發，遊戲須清理並以目前成績結束
}

export interface MiniGameModule {
  hint: string
  start: (config: MiniGameConfig) => Promise<MiniGameResult>
}
