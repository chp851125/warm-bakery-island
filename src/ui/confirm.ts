// 統一風格的確認視窗（取代瀏覽器原生 confirm）；用 <dialog> 的 top layer，疊在其他彈窗之上
export function confirmDialog(message: string, okLabel = '確定', cancelLabel = '取消'): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog')
    dialog.className = 'confirm-dialog'
    dialog.setAttribute('role', 'alertdialog')
    dialog.innerHTML = `
      <div>
        <p><b></b></p>
        <div class="result-actions">
          <button type="button" class="btn" data-id="no"></button>
          <button type="button" class="btn btn-danger" data-id="yes"></button>
        </div>
      </div>`
    dialog.querySelector('b')!.textContent = message
    const no = dialog.querySelector<HTMLButtonElement>('[data-id="no"]')!
    const yes = dialog.querySelector<HTMLButtonElement>('[data-id="yes"]')!
    no.textContent = cancelLabel
    yes.textContent = okLabel
    let answer = false
    yes.addEventListener('click', () => {
      answer = true
      dialog.close()
    })
    no.addEventListener('click', () => dialog.close())
    dialog.addEventListener('close', () => {
      dialog.remove()
      resolve(answer)
    })
    document.body.append(dialog)
    dialog.showModal()
    no.focus()
  })
}
