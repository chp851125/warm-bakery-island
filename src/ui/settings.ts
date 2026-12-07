import { clearSave, exportCode, importCode, isAutoSave, saveGame, setAutoSave } from '../core/save'
import { confirmDialog } from './confirm'
import { createDefaultState, getState, replaceState, setState } from '../core/state'

const RESET_LABEL = '重新開始'
const CONFIRM_MS = 3000

export function initSettings(): void {
  const root = document.createElement('div')
  root.innerHTML = `
    <div class="settings-bar">
      <button type="button" class="btn" data-id="autosave"></button>
      <button type="button" class="btn settings-open">設定</button>
    </div>
    <div class="overlay" hidden>
      <div class="dialog" role="dialog" aria-modal="true" aria-label="設定">
        <div class="dialog-head">
          <h2>設定</h2>
          <button type="button" class="btn" data-id="close">關閉</button>
        </div>
        <p>進度只存在這個瀏覽器，不會上傳。換瀏覽器或裝置請先匯出。</p>
        <section>
          <h3>音效</h3>
          <button type="button" class="btn" data-id="sound"></button>
        </section>
        <section>
          <h3>瀏覽器儲存</h3>
          <p>頁面右上角的「存檔」開關可決定是否儲存在這個瀏覽器。</p>
          <button type="button" class="btn btn-danger" data-id="delete-save">刪除紀錄</button>
          <p data-id="autosave-msg" aria-live="polite"></p>
        </section>
        <section>
          <h3>匯出</h3>
          <button type="button" class="btn" data-id="export">產生代碼</button>
          <textarea data-id="export-code" rows="4" readonly aria-label="匯出代碼"></textarea>
          <button type="button" class="btn" data-id="copy">複製</button>
          <p data-id="export-msg" aria-live="polite"></p>
        </section>
        <section>
          <h3>匯入</h3>
          <textarea data-id="import-code" rows="4" placeholder="貼上代碼" aria-label="匯入代碼"></textarea>
          <button type="button" class="btn" data-id="import">匯入</button>
          <p data-id="import-msg" aria-live="polite"></p>
        </section>
        <section>
          <h3>重新開始</h3>
          <p>清除存檔並重置所有進度。</p>
          <button type="button" class="btn btn-danger" data-id="reset">${RESET_LABEL}</button>
        </section>
      </div>
    </div>
  `
  document.body.append(root)

  const find = <T extends HTMLElement = HTMLElement>(id: string) =>
    root.querySelector<T>(`[data-id="${id}"]`)!
  const overlay = root.querySelector<HTMLDivElement>('.overlay')!
  const exportBox = find<HTMLTextAreaElement>('export-code')
  const importBox = find<HTMLTextAreaElement>('import-code')
  const exportMsg = find('export-msg')
  const importMsg = find('import-msg')
  const resetBtn = find('reset')

  const soundBtn = find('sound')
  const showSound = () => (soundBtn.textContent = getState().sound ? '音效：開' : '音效：關')
  soundBtn.addEventListener('click', () => {
    setState((s) => ({ ...s, sound: !s.sound }))
    showSound()
  })

  const autoBtn = find('autosave')
  const autoMsg = find('autosave-msg')
  const showAuto = () => {
    autoBtn.textContent = isAutoSave() ? '存檔：開' : '存檔：關'
  }
  showAuto()
  autoBtn.addEventListener('click', async () => {
    if (isAutoSave()) {
      if (!(await confirmDialog('關閉後會刪除這個瀏覽器中的存檔，之後不再儲存，重新整理就會從頭開始。確定要關閉嗎？', '關閉並刪除', '取消'))) return
      clearSave()
      setAutoSave(false)
      autoMsg.textContent = '已關閉並刪除紀錄，瀏覽器內已沒有存檔。'
    } else {
      setAutoSave(true)
      saveGame(getState()) // 開啟時立刻存下目前所有紀錄
      autoMsg.textContent = '已開啟，目前進度已儲存，之後會自動儲存。'
    }
    showAuto()
  })
  find('delete-save').addEventListener('click', async () => {
    if (!(await confirmDialog('確定要刪除瀏覽器中的紀錄嗎？刪除後無法復原。', '刪除', '取消'))) return
    clearSave()
    autoMsg.textContent = isAutoSave()
      ? '已刪除瀏覽器中的紀錄；自動儲存仍開啟，下次操作會重新儲存。'
      : '已刪除瀏覽器中的紀錄。'
  })

  let resetTimer: number | undefined
  const disarmReset = () => {
    clearTimeout(resetTimer)
    resetTimer = undefined
    resetBtn.textContent = RESET_LABEL
  }

  const close = () => {
    overlay.hidden = true
    disarmReset()
  }

  root.querySelector('.settings-open')!.addEventListener('click', () => {
    exportBox.value = ''
    importBox.value = ''
    exportMsg.textContent = ''
    importMsg.textContent = ''
    showSound()
    showAuto()
    autoMsg.textContent = ''
    overlay.hidden = false
  })
  find('close').addEventListener('click', close)

  // 按下與放開都在背景上才關閉，避免拖曳選字時誤關
  let pressedBackdrop = false
  overlay.addEventListener('pointerdown', (e) => {
    pressedBackdrop = e.target === overlay
  })
  overlay.addEventListener('click', (e) => {
    if (pressedBackdrop && e.target === overlay) close()
  })

  find('export').addEventListener('click', () => {
    exportBox.value = exportCode()
    exportMsg.textContent = ''
  })

  find('copy').addEventListener('click', async () => {
    if (!exportBox.value) {
      exportMsg.textContent = '請先產生代碼'
      return
    }
    try {
      await navigator.clipboard.writeText(exportBox.value)
      exportMsg.textContent = '已複製'
    } catch {
      exportBox.select()
      exportMsg.textContent = '請手動複製'
    }
  })

  find('import').addEventListener('click', () => {
    const result = importCode(importBox.value)
    importMsg.textContent = result.ok ? '匯入成功' : (result.error ?? '')
  })

  resetBtn.addEventListener('click', () => {
    if (resetTimer === undefined) {
      resetBtn.textContent = '再按一次確認'
      resetTimer = window.setTimeout(disarmReset, CONFIRM_MS)
      return
    }
    clearSave()
    replaceState(createDefaultState())
    close() // 關閉設定，讓玩家看到重置後的島
  })
}
