import { getState, subscribe, type GameState } from '../core/state'

// 共用彈窗：用原生 <dialog>，Esc 關閉與焦點管理由瀏覽器處理；開啟期間隨狀態重繪內容
export function openModal(title: string, render: (s: GameState) => string): HTMLDialogElement {
  const dialog = document.createElement('dialog')
  dialog.className = 'dialog modal'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2>${title}</h2>
      <button type="button" class="btn" data-id="close">關閉</button>
    </div>
    <div data-id="body"></div>
  `
  const body = dialog.querySelector<HTMLDivElement>('[data-id="body"]')!
  const update = (s: GameState) => {
    body.innerHTML = render(s)
  }
  update(getState())
  const unsubscribe = subscribe(update)

  dialog.addEventListener('close', () => {
    unsubscribe()
    dialog.remove()
  })
  dialog.querySelector('[data-id="close"]')!.addEventListener('click', () => dialog.close())

  // 按下與放開都在背景上才關閉
  let pressedBackdrop = false
  const isBackdrop = (e: MouseEvent) => {
    const r = dialog.getBoundingClientRect()
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  }
  dialog.addEventListener('pointerdown', (e) => {
    pressedBackdrop = isBackdrop(e)
  })
  dialog.addEventListener('click', (e) => {
    if (pressedBackdrop && isBackdrop(e)) dialog.close()
  })

  document.body.append(dialog)
  dialog.showModal()
  return dialog
}
