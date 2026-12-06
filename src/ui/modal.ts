import { getState, subscribe, type GameState } from '../core/state'

// render 回傳的字串以此分隔：前段放可捲動內容，後段固定在彈窗底部（例如販售按鈕）
export const FOOT_MARK = '<!--foot-->'

// 滑鼠按住拖曳捲動（觸控裝置本來就能滑動）
function enableDragScroll(el: HTMLElement): void {
  let startY = 0
  let startTop = 0
  let dragging = false
  let moved = false
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    startY = e.clientY
    startTop = el.scrollTop
    dragging = true
    moved = false
  })
  el.addEventListener('pointermove', (e) => {
    if (!dragging) return
    const dy = e.clientY - startY
    if (!moved && Math.abs(dy) < 6) return
    if (!moved) {
      moved = true
      el.setPointerCapture(e.pointerId)
      el.classList.add('is-dragging')
    }
    el.scrollTop = startTop - dy
  })
  const stop = () => {
    dragging = false
    el.classList.remove('is-dragging')
  }
  el.addEventListener('pointerup', stop)
  el.addEventListener('pointercancel', stop)
  // 拖曳結束時不要誤觸按鈕
  el.addEventListener(
    'click',
    (e) => {
      if (!moved) return
      moved = false
      e.stopPropagation()
      e.preventDefault()
    },
    true,
  )
}

// 共用彈窗：用原生 <dialog>，Esc 關閉與焦點管理由瀏覽器處理；開啟期間隨狀態重繪內容
// 標題與底部固定，只有中間內容區捲動；dialog 收到 'refresh' 事件會依目前狀態重繪
export function openModal(title: string, render: (s: GameState) => string): HTMLDialogElement {
  const dialog = document.createElement('dialog')
  dialog.className = 'dialog modal panel-modal'
  dialog.setAttribute('aria-label', title)
  dialog.innerHTML = `
    <div class="dialog-head">
      <h2>${title}</h2>
      <button type="button" class="btn" data-id="close">關閉</button>
    </div>
    <div class="panel-body" data-id="body"></div>
    <div class="panel-foot" data-id="foot"></div>
    <div class="panel-status" data-id="status" role="status"></div>
  `
  const body = dialog.querySelector<HTMLDivElement>('[data-id="body"]')!
  const foot = dialog.querySelector<HTMLDivElement>('[data-id="foot"]')!
  const update = (s: GameState) => {
    const [main, fixed = ''] = render(s).split(FOOT_MARK)
    body.innerHTML = main
    foot.innerHTML = fixed
  }
  update(getState())
  const unsubscribe = subscribe(update)
  dialog.addEventListener('refresh', () => update(getState()))
  enableDragScroll(body)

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
