// 島上裝飾（純觀賞，不可點擊）：座標與島嶼底圖共用 360×480；動畫寫在 style.css
const LINE = 'stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

type Point = readonly [number, number]

// 外層負責定位，內層才能套 CSS 動畫而不蓋掉位置
export const at = ([x, y]: Point, body: string, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${body}</g>`

const delay = (i: number) => `style="animation-delay:-${i * 0.7}s"`

export const tree = (p: Point, i: number, scale = 1) => at(p, `
  <path d="M-4 0v-14h8V0Z" fill="#a8704a"/>
  <g class="sway" ${delay(i)}>
    <path d="M-16-14c-10-4-8-18 2-18c0-14 26-16 28-2c12 0 14 18 2 21c-8 5-24 5-32-1Z" fill="#8fcf7e"/>
    <circle cx="-6" cy="-24" r="2.5" fill="#e87d5a"/><circle cx="9" cy="-31" r="2.5" fill="#e87d5a"/>
  </g>`, scale)

export const flower = (p: Point, color: string, i: number) => at(p, `
  <g class="sway" ${delay(i)}>
    <path d="M0 6v-7" fill="none"/>
    <path d="M0-12q6-3 5 3q5 5-2 6q-3 5-6 0q-7-1-2-6q-1-6 5-3Z" fill="${color}" stroke-width="2"/>
    <circle cy="-6" r="1.5" fill="#fff3dc" stroke="none"/>
  </g>`)

const blade = (angle: number) => `<g transform="rotate(${angle})">
  <path d="M0 0v-34h12l-4 28Z" fill="#fff3dc"/><path d="M1-22h9M1-12h7" fill="none" stroke-width="2"/></g>`

const WINDMILL = at([76, 108], `
  <path d="M-21 0l7-44h28l7 44Z" fill="#fff3dc"/>
  <path d="M-18-43q18-26 36 0Z" fill="#e87d5a"/>
  <path d="M-6 0v-11a6 6 0 0 1 12 0V0Z" fill="#7a4a2b"/>
  <g transform="translate(0 -44)"><g class="mill-blades">${[20, 110, 200, 290].map(blade).join('')}</g>
    <circle r="5" fill="#f7c873"/></g>`)

export const bush = (p: Point) => at(p, `
  <path d="M-14 6c-8-2-6-14 3-13c1-10 20-10 21 0c10-1 12 12 3 13Z" fill="#8fcf7e"/>
  <circle cx="-7" r="3" fill="#e87d5a" stroke-width="2"/><circle cx="3" cy="-6" r="3" fill="#e87d5a" stroke-width="2"/>
  <circle cx="9" cy="2" r="3" fill="#e87d5a" stroke-width="2"/>`)

const MILK_STAND = at([298, 398], `
  <path d="M-24 0v-34M24 0v-34" fill="none"/>
  <path d="M-31-34l7-16h48l7 16q-8 9-15 0q-8 9-16 0q-8 9-16 0q-7 9-15 0Z" fill="#cfeaf2"/>
  <path d="M-27 0v-15h54V0Z" fill="#f0a95b"/>
  <path d="M-14-15v-11l3-4v-5h8v5l3 4v11Z" fill="#fff"/><path d="M-12-35h10" fill="none" stroke="#e87d5a"/>
  <path d="M6-15v-10h11v10Z" fill="#fff"/><path d="M17-23q6 0 4 6h-4" fill="none"/>`, 0.85)

export const DOCK = `
  <path d="M226 442h22v34h-22ZM248 454h30v20h-30Z" fill="#d9a066"/>
  <path d="M226 452h22M226 463h22M259 454v20" fill="none" stroke-width="2"/>
  ${at([310, 458], `<g class="bob">
    <path d="M0-4v-34" fill="none"/>
    <path d="M2-38q24 10 22 28H2Z" fill="#fff3dc"/>
    <path d="M0-38l-14 6l14 5Z" fill="#e87d5a"/>
    <path d="M-28-6h58q-4 20-18 20h-24q-14-2-16-20Z" fill="#f0a95b"/>
    <circle cx="-6" cy="3" r="3" fill="#fff3dc" stroke-width="2"/><circle cx="10" cy="3" r="3" fill="#fff3dc" stroke-width="2"/>
  </g>`)}`

// 主島的空地裝飾：池塘、長椅、路燈（只放在建築之間與下方的空地）
const POND = at([284, 338], `
  <ellipse rx="34" ry="20" fill="#cfeaf2"/>
  <path d="M-16-2q6-5 12 0M6 5q5-4 10 0" fill="none" stroke="#fff" stroke-width="2"/>
  <ellipse cx="16" cy="-7" rx="8" ry="4.500" fill="#8fcf7e" stroke-width="2"/>`)

const BENCH = at([98, 420], `
  <path d="M-16 2v9M16 2v9" fill="none"/>
  <rect x="-22" y="-6" width="44" height="9" rx="4" fill="#d9a066"/>
  <rect x="-22" y="-18" width="44" height="9" rx="4" fill="#a8704a"/>`)

const lamp = (p: Point) => at(p, `
  <path d="M0 12V-20" fill="none" stroke-width="4"/>
  <circle cy="-27" r="8" fill="#ffe56a"/>`)

export const WAVES: readonly Point[] = [[4, 330], [326, 118], [52, 466], [150, 476], [6, 66], [322, 410]]

export const wave = (p: Point, i: number) =>
  at(p, `<path class="wave" ${delay(i)} d="M0 0q7-7 14 0t14 0" fill="none" stroke="#fff"/>`)

export const ISLAND_DECOR = `
<svg class="island-bg" viewBox="0 0 360 480" aria-hidden="true">
  <g ${LINE}>
    ${WAVES.map(wave).join('')}
    ${WINDMILL}
    ${tree([266, 92], 0)}${tree([292, 118], 1, 0.8)}${tree([122, 70], 2, 0.75)}
    ${tree([42, 222], 3, 0.9)}${tree([322, 238], 4)}
    ${MILK_STAND}
    ${POND}${BENCH}${lamp([206, 414])}${lamp([38, 408])}
    ${bush([150, 418])}${bush([62, 424])}${bush([318, 296])}
    ${flower([126, 436], '#f6a5c0', 6)}${flower([176, 438], '#fff', 7)}${flower([236, 300], '#f7c873', 8)}${flower([320, 372], '#f6a5c0', 9)}
    ${DOCK}
    ${flower([112, 150], '#e87d5a', 1)}${flower([250, 176], '#f7c873', 2)}${flower([181, 218], '#fff', 3)}
    ${flower([34, 300], '#f7c873', 4)}${flower([318, 192], '#e87d5a', 5)}
  </g>
</svg>`

const cloud = (p: Point, i: number, scale = 1) => at(p, `
  <path class="cloud" style="animation-delay:-${i * 5}s" d="M-24 8c-12 0-12-16 1-16c1-13 20-15 24-4c9-9 24-2 20 8c11 1 10 12-1 12Z" fill="#fff"/>`, scale)

// 雲飄在最上層，不擋點擊
export const CLOUDS = `
<svg class="island-bg island-clouds" viewBox="0 0 360 480" aria-hidden="true">
  <g ${LINE}>${cloud([48, 24], 0)}${cloud([210, 20], 1, 0.7)}${cloud([308, 58], 2, 0.85)}</g>
</svg>`
