// 原創手繪風 SVG
const LINE = 'stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

export const ISLAND_BG = `
<svg class="island-bg" viewBox="0 0 360 480" aria-hidden="true">
  <g ${LINE}>
    <path d="M30 110C60 40 140 20 205 36C290 40 352 100 340 180C368 260 346 360 300 420C240 478 120 474 62 428C8 380 0 300 24 240C8 200 10 150 30 110Z" fill="#f7dca0"/>
    <path d="M48 122C76 66 144 44 204 56C276 60 328 110 318 180C342 254 324 346 284 398C230 450 128 448 80 408C32 366 24 298 46 240C30 200 30 158 48 122Z" fill="#bfe3a8"/>
    <path d="M180 190C150 230 220 260 180 300C150 330 190 350 180 390" fill="none" stroke="#f7dca0" stroke-width="16"/>
    <path d="M96 218C130 250 240 232 266 214M92 360C140 322 230 340 272 368" fill="none" stroke="#f7dca0" stroke-width="12"/>
  </g>
</svg>`

export const building = (body: string) => `<svg viewBox="0 0 120 100" aria-hidden="true"><g ${LINE}>${body}</g></svg>`

export const VOLCANO_ART = building(`
  <path d="M8 94L40 32q20 10 40 0l32 62Z" fill="#a8704a"/>
  <path d="M40 32q20-12 40 0l7 14q-7 12-13 0q-5 22-14 4q-8 16-14-2q-5 8-12-3Z" fill="#e87d5a"/>
  <path d="M46 94V80a14 14 0 0 1 28 0v14Z" fill="#5a3418"/>
  <path d="M52 94q-2-12 8-18q10 8 8 18Z" fill="#f0a95b"/>
  <circle cx="52" cy="16" r="7" fill="#fff"/><circle cx="68" cy="9" r="6" fill="#fff"/>`)

export const ORDER_BOARD_ART = building(`
  <path d="M30 70v26M90 70v26" fill="none" stroke-width="8"/>
  <rect x="12" y="22" width="96" height="60" rx="10" fill="#a8704a"/>
  <path d="M6 26L60 5l54 21Z" fill="#e87d5a"/>
  <g fill="#fff3dc"><rect x="21" y="35" width="23" height="30" rx="3" transform="rotate(-6 32 50)"/><rect x="49" y="39" width="23" height="32" rx="3"/><rect x="77" y="34" width="23" height="30" rx="3" transform="rotate(6 88 49)"/></g>
  <g fill="#e87d5a"><circle cx="32" cy="39" r="3"/><circle cx="60" cy="43" r="3"/><circle cx="88" cy="39" r="3"/></g>
  <path d="M27 51h12M55 55h12M55 63h8M82 50h12" fill="none"/>`)

export const WORKSHOP_ART = building(`
  <rect x="22" y="46" width="76" height="48" rx="6" fill="#fff3dc"/>
  <path d="M10 50L60 10l50 40Z" fill="#f0a95b"/>
  <rect x="48" y="64" width="24" height="30" rx="10" fill="#7a4a2b"/>
  <circle cx="35" cy="66" r="7" fill="#f7c873"/><circle cx="85" cy="66" r="7" fill="#f7c873"/>
  <circle cx="60" cy="33" r="9" fill="#fff3dc"/>`)

export const SHOP_ART = building(`
  <rect x="18" y="38" width="84" height="56" rx="6" fill="#f7c873"/>
  <path d="M12 22h96l4 22q-9 12-17 0q-9 12-18 0q-8 12-17 0q-9 12-18 0q-8 12-17 0q-8 12-17 0Z" fill="#e87d5a"/>
  <rect x="28" y="60" width="34" height="22" rx="4" fill="#fff3dc"/>
  <path d="M33 80q12-22 24 0Z" fill="#f0a95b"/>
  <rect x="72" y="60" width="22" height="34" rx="4" fill="#7a4a2b"/>`)

export const STORAGE_ART = building(`
  <rect x="16" y="52" width="48" height="42" rx="5" fill="#f0a95b"/>
  <path d="M16 52l48 42M64 52l-48 42" fill="none"/>
  <path d="M68 94q-8-34 10-46l-4-12h22l-4 12q18 12 10 46Z" fill="#fff3dc"/>
  <path d="M78 48h14M78 70q7 8 14 0" fill="none"/>
  <rect x="28" y="26" width="30" height="26" rx="4" fill="#f7c873"/>`)

// 粉鑽店：粉紅水晶小屋
export const GEM_ART = building(`
  <path d="M18 94V50h84v44Z" fill="#fff3dc"/>
  <path d="M10 52L60 18l50 34Z" fill="#f6a5c0"/>
  <path d="M60 4l12 12l-12 14l-12-14Z" fill="#cfeaf2"/><path d="M48 16h24M60 4v26" fill="none" stroke-width="2"/>
  <path d="M46 94V70a14 14 0 0 1 28 0v24Z" fill="#7a4a2b"/>
  <path d="M26 64l6-8l6 8l-6 8Z" fill="#cfeaf2" stroke-width="2"/><path d="M82 64l6-8l6 8l-6 8Z" fill="#f6a5c0" stroke-width="2"/>`)

// 圖鑑館：書本造型的小屋
export const CODEX_ART = building(`
  <path d="M14 92V40q46-16 92 0v52Z" fill="#d9a066"/>
  <path d="M60 30v62" fill="none"/>
  <path d="M22 46q20-8 34 0v38q-14-8-34 0Zm42 0q14-8 34 0v38q-20-8-34 0Z" fill="#fff3dc"/>
  <path d="M28 56q12-4 22 0M28 66q12-4 22 0M70 56q12-4 22 0M70 66q12-4 22 0" fill="none" stroke-width="2"/>
  <circle cx="60" cy="20" r="11" fill="#f7c873"/><path d="M60 14v7l5 3" fill="none" stroke-width="2"/>`)

// 佈置工坊：花盆與小鏟子
export const DECOR_ART = building(`
  <path d="M16 94V56h88v38Z" fill="#bfe3a8"/>
  <path d="M10 58L60 22l50 36Z" fill="#e87d5a"/>
  <path d="M44 94V74a16 16 0 0 1 32 0v20Z" fill="#a8704a"/>
  <g fill="#f6a5c0"><circle cx="30" cy="50" r="6"/><circle cx="90" cy="50" r="6"/></g>
  <g fill="#f7c873"><circle cx="30" cy="50" r="2.5" stroke="none"/><circle cx="90" cy="50" r="2.5" stroke="none"/></g>
  <path d="M86 90l18-30" fill="none" stroke-width="5"/><path d="M98 54l10-2l-2 12Z" fill="#cfeaf2"/>`)
