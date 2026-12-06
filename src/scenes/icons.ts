// 選單插圖：比照揉麵糰的畫風（圓潤、粗外框、有臉有腮紅）
import type { MaterialId } from '../data/materials'
import type { MiniGameId } from '../data/minigames'
import type { RecipeId } from '../data/recipes'

const icon = (body: string) =>
  `<svg class="icon" viewBox="0 0 64 64" aria-hidden="true"><g stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`

// 以 (x, y) 為中心的笑臉；眼嘴顏色在深色食物上改用奶油色
const face = (x: number, y: number, ink = '#5a3418') => `
  <g stroke="none">
    <circle cx="${x - 7}" cy="${y}" r="2.5" fill="${ink}"/><circle cx="${x + 7}" cy="${y}" r="2.5" fill="${ink}"/>
    <circle cx="${x - 12}" cy="${y + 5}" r="3.5" fill="#e87d5a" opacity=".6"/><circle cx="${x + 12}" cy="${y + 5}" r="3.5" fill="#e87d5a" opacity=".6"/>
  </g>
  <path d="M${x - 4} ${y + 4}q4 4 8 0" fill="none" stroke="${ink}" stroke-width="2"/>`

const DOUGH = icon(`<path d="M32 12c16 0 27 11 27 23 0 13-12 18-27 18S5 48 5 35c0-12 11-23 27-23Z" fill="#fbe3b0"/>${face(32, 33)}`)

const FLOUR = icon(`
  <path d="M21 8h22l-4 10q18 9 15 30q-2 10-22 10T10 48q-3-21 15-30Z" fill="#fff3dc"/>
  <path d="M24 19h16" fill="none"/>${face(32, 35)}`)

const CHOCOLATE = icon(`
  <circle cx="32" cy="34" r="23" fill="#7a4a2b"/>
  <path d="M18 24q4-7 12-8" fill="none" stroke="#f7c873"/>${face(32, 34, '#fff3dc')}`)

const EGG = icon(`<path d="M32 7c13 0 23 21 23 32 0 13-10 19-23 19S9 52 9 39C9 28 19 7 32 7Z" fill="#fff"/>${face(32, 37)}`)

const STRAWBERRY = icon(`
  <path d="M32 58C18 52 7 39 8 27q2-12 24-10q22-2 24 10c1 12-10 25-24 31Z" fill="#e87d5a"/>
  <path d="M18 17l9-3-2-9 7 6 7-6-2 9 9 3q-14 8-28 0Z" fill="#6fae52"/>
  <g fill="#fff3dc" stroke="none"><circle cx="18" cy="28" r="2"/><circle cx="46" cy="28" r="2"/><circle cx="32" cy="49" r="2"/></g>
  ${face(32, 33)}`)

const MILK = icon(`
  <path d="M22 18v-8h20v8l8 12v26q0 4-4 4H18q-4 0-4-4V30Z" fill="#fff"/>
  <rect x="20" y="5" width="24" height="9" rx="4" fill="#9fd0e4"/>${face(32, 40)}`)

const HONEY = icon(`
  <path d="M14 22h36q8 8 6 22q-2 15-24 15T8 44q-2-14 6-22Z" fill="#f0a95b"/>
  <rect x="12" y="9" width="40" height="13" rx="5" fill="#f7c873"/>
  <path d="M17 24q3 12 8 4q4-5 7-4" fill="none" stroke="#f7c873" stroke-width="5"/>${face(32, 42)}`)

const APPLE = icon(`
  <path d="M32 18q-4-8 2-11" fill="none"/><path d="M34 16q10-7 16 0q-9 6-16 0Z" fill="#6fae52"/>
  <path d="M32 19c-9-6-26-3-26 17c0 14 11 24 19 24c3 0 5-1 7-1s4 1 7 1c8 0 19-10 19-24c0-20-17-23-26-17Z" fill="#e87d5a"/>${face(32, 39)}`)

const LEMON = icon(`
  <path d="M5 34q0-9 9-9q5-15 18-15t18 15q9 0 9 9t-9 9q-5 15-18 15T14 43q-9 0-9-9Z" fill="#ffe56a"/>
  <path d="M44 14q8-8 15-3q-6 8-15 3Z" fill="#6fae52"/>${face(32, 35)}`)

const PEACH = icon(`
  <path d="M33 16q7-11 17-6q-5 10-17 6Z" fill="#6fae52"/>
  <path d="M32 17c-12-7-26 4-24 20c3 13 14 21 24 21s21-8 24-21c2-16-12-27-24-20Z" fill="#f9b4a0"/>
  <path d="M32 17q-6 18 0 41" fill="none" stroke-width="2" opacity=".5"/>${face(32, 40)}`)

const BUTTER = icon(`
  <path d="M8 26l10-10h38v22L46 50H8Z" fill="#ffe27a"/>
  <path d="M8 26h38v24M46 26l10-10" fill="none"/>${face(27, 38)}`)

const CHERRY = icon(`<path d="M32 22Q26 10 20 6M32 22Q40 12 48 8" fill="none"/><path d="M34 10q10-6 20 2q-8 8-20-2Z" fill="#6fae52"/><circle cx="22" cy="42" r="15" fill="#e8506a"/><circle cx="44" cy="40" r="15" fill="#e8506a"/>${face(22, 41, '#fff3dc')}${face(44, 39, '#fff3dc')}`)

const GRAPE = icon(`<path d="M32 16q-2-8 4-12" fill="none"/><path d="M33 12q10-8 20-2q-9 8-20 2Z" fill="#6fae52"/><circle cx="20" cy="26" r="11" fill="#8a5fd1"/><circle cx="44" cy="26" r="11" fill="#8a5fd1"/><circle cx="32" cy="38" r="12" fill="#8a5fd1"/><circle cx="32" cy="53" r="8" fill="#8a5fd1"/><g fill="#c9b0f0" stroke="none"><circle cx="16" cy="22" r="3"/><circle cx="40" cy="22" r="3"/></g>${face(32, 37, '#fff3dc')}`)

const BLUEBERRY = icon(`<circle cx="32" cy="35" r="24" fill="#6b5bd2"/><path d="M24 14l8 6 8-6" fill="#8e82e8"/><path d="M20 22q5-4 11-4" fill="none" stroke="#c8c0f8"/>${face(32, 36, '#fff3dc')}`)

const RAINBOW = icon(`
  <path d="M4 46a28 28 0 0 1 56 0Z" fill="#e87d5a"/><path d="M12 46a20 20 0 0 1 40 0Z" fill="#f7c873"/><path d="M20 46a12 12 0 0 1 24 0Z" fill="#bfe3a8"/>
  <path d="M6 58q-4-10 5-11q4-7 11-3q7-5 12 2q10-1 9 8q0 4-5 4H11q-5 0-5-0Z" fill="#fff"/>${face(32, 52)}`)

const STARDUST = icon(`<path d="M32 6l7 17 18 2-14 12 5 18-16-9-16 9 5-18L7 25l18-2Z" fill="#ffdd55"/>${face(32, 33)}`)

const MOONLIGHT = icon(`
  <circle cx="32" cy="34" r="24" fill="#dce4ff"/>
  <g fill="#b8c4f0" stroke="none"><circle cx="16" cy="26" r="3"/><circle cx="50" cy="44" r="3"/><circle cx="44" cy="19" r="2"/></g>${face(32, 34)}`)

const MARSHMALLOW = icon(`<rect x="9" y="12" width="46" height="42" rx="17" fill="#fff"/><path d="M18 22q4-5 10-5" fill="none" stroke="#e6e0f0"/>${face(32, 36)}`)

const SUGAR = icon(`<rect x="8" y="10" width="48" height="46" rx="11" fill="#fdf6ff"/><path d="M46 17l2 4l4 2l-4 2l-2 4l-2-4l-4-2l4-2Z" fill="#f6a5c0" stroke-width="2"/>${face(30, 36)}`)

export const MATERIAL_ICONS: Readonly<Record<MaterialId, string>> = {
  dough: DOUGH,
  flour: FLOUR,
  chocolate: CHOCOLATE,
  egg: EGG,
  strawberry: STRAWBERRY,
  milk: MILK,
  honey: HONEY,
  butter: BUTTER,
  apple: APPLE,
  lemon: LEMON,
  peach: PEACH,
  cherry: CHERRY,
  blueberry: BLUEBERRY,
  grape: GRAPE,
  rainbow: RAINBOW,
  stardust: STARDUST,
  moonlight: MOONLIGHT,
  marshmallow: MARSHMALLOW,
  sugar: SUGAR,
}

export const GAME_ICONS: Readonly<Record<MiniGameId, string>> = {
  kneading: icon(`
    <path d="M32 22c15 0 25 9 25 19s-11 16-25 16S7 51 7 41s10-19 25-19Z" fill="#fbe3b0"/>${face(32, 39)}
    <path d="M5 13h8M51 13h8" fill="none" stroke-width="5"/>
    <rect x="13" y="6" width="38" height="14" rx="6" fill="#f0a95b"/>`),
  sifting: icon(`
    <path d="M8 22h48q-3 22-24 22T8 22Z" fill="#f7c873"/>
    <ellipse cx="32" cy="22" rx="24" ry="8" fill="#fff"/>${face(32, 32)}
    <g fill="#fff" stroke-width="2"><circle cx="22" cy="52" r="3"/><circle cx="33" cy="57" r="3"/><circle cx="44" cy="51" r="3"/></g>
    <path d="M40 18q0-15 18-14 1 15-18 14Z" fill="#bfe3a8"/>
    <path d="M7 19l4-9 10-1 4 10Z" fill="#a89a8e"/>`),
  flourBag: icon(`
    <path d="M14 26h36q-4 6-1 13q5 11 1 16q-4 4-18 4t-18-4q-4-5 1-16q3-7-1-13Z" fill="#fff3dc"/>
    <path d="M17 37h30" fill="none" stroke="#e87d5a" stroke-dasharray="4 5"/>
    <path d="M30 5l20 6-5 12-18-9Z" fill="#f0a95b"/>
    <path d="M28 17l-2 7" fill="none" stroke="#fff" stroke-width="5"/>${face(32, 44)}`),
  cocoaCrack: icon(`
    <path d="M5 40q9-20 27-20t27 20q-9 19-27 19T5 40Z" fill="#f0a95b"/>
    <path d="M32 21l-4 6 6 4-3 4" fill="none"/>
    <path d="M14 6l6 9M32 4v10M50 6l-6 9" fill="none" stroke="#e87d5a" stroke-width="4"/>${face(32, 42)}`),
  eggSort: icon(`
    <path d="M18 8c7 0 12 11 12 17 0 7-5 10-12 10S6 32 6 25C6 19 11 8 18 8Z" fill="#fff"/>
    <path d="M46 8c7 0 12 11 12 17 0 7-5 10-12 10s-12-3-12-10c0-6 5-17 12-17Z" fill="#c98a55"/>
    <path d="M6 38h52q-4 20-26 20T6 38Z" fill="#bfe3a8"/>${face(32, 44)}`),
  chocolateCatch: icon(`
    <circle cx="20" cy="14" r="8" fill="#7a4a2b"/><circle cx="46" cy="19" r="7" fill="#7a4a2b"/>
    <path d="M7 32h50l-7 25H14Z" fill="#f0a95b"/>${face(32, 42)}`),
  eggDrop: icon(`
    <path d="M17 7l6 6 5-5 4 7q-3 9-13 6-6-5-2-14Z" fill="#fff"/>
    <circle cx="41" cy="22" r="8" fill="#f7c873"/>
    <path d="M7 34h50q-3 24-25 24T7 34Z" fill="#bfe3a8"/>${face(32, 42)}`),
  berryMemory: icon(`
    <rect x="5" y="10" width="31" height="42" rx="7" transform="rotate(-10 20 31)" fill="#f0a95b"/>
    <rect x="24" y="12" width="35" height="46" rx="8" fill="#fff"/>
    <path d="M33 23l5-1-1-6 5 4 4-4-1 6 6 1q-9 6-18 0Z" fill="#6fae52"/>
    <path d="M42 53c-9-4-15-12-14-20q2-8 14-7q12-1 14 7c1 8-5 16-14 20Z" fill="#e87d5a"/>${face(42, 36)}`),
  cakeStack: icon(`
    <rect x="18" y="6" width="30" height="13" rx="5" fill="#f6a5c0"/>
    <rect x="13" y="22" width="36" height="13" rx="5" fill="#fff3dc"/>
    <rect x="7" y="38" width="50" height="21" rx="8" fill="#f7c873"/>${face(32, 46)}`),
  pipingMemory: icon(`
    <path d="M12 56q-9-13 9-16q-8-12 8-14q-3-9 6-15q-1 8 6 12q10 6 2 17q18 3 10 16Z" fill="#f6a5c0"/>
    <path d="M5 7l15 3-8 14Z" fill="#bfe3a8"/>
    <circle cx="52" cy="16" r="6" fill="#f0a95b"/>${face(32, 44)}`),
  milkMix: icon(`
    <path d="M10 24h44l-5 34H15Z" fill="#9fd0e4"/>
    <path d="M12 24q20-26 40 0" fill="none"/>
    <path d="M13 29q10 8 19 0t19 0" fill="none" stroke="#fff" stroke-width="5"/>${face(32, 43)}`),
  honeyFlower: icon(`
    <g fill="#f6a5c0"><circle cx="32" cy="15" r="11"/><circle cx="49" cy="28" r="11"/><circle cx="43" cy="49" r="11"/><circle cx="21" cy="49" r="11"/><circle cx="15" cy="28" r="11"/></g>
    <circle cx="32" cy="33" r="18" fill="#f7c873"/>${face(32, 31)}`),
  ovenBell: icon(`
    <path d="M10 46q2-28 22-32q20 4 22 32Z" fill="#f7c873"/>
    <rect x="6" y="46" width="52" height="9" rx="4.5" fill="#f0a95b"/>
    <path d="M6 14l7 5M58 14l-7 5M32 4v6" fill="none"/>${face(32, 34)}`),
  riverDodge: icon(`
    <path d="M4 40q14-8 28 0t28 0v18H4Z" fill="#7a4a2b"/>
    <path d="M10 26h44q-4 22-22 22T10 26Z" fill="#f0a95b"/>
    <path d="M32 26V8l14 12Z" fill="#fff3dc"/>${face(32, 32)}`),
  eggCount: icon(`
    <path d="M6 40q0 16 26 16t26-16Z" fill="#c98f56"/>
    <path d="M32 8c9 0 16 14 16 22 0 8-7 12-16 12s-16-4-16-12C16 22 23 8 32 8Z" fill="#fff"/>${face(32, 28)}`),
  butterChurn: icon(`
    <path d="M14 22h36l-4 34H18Z" fill="#c98f56"/>
    <ellipse cx="32" cy="22" rx="18" ry="6" fill="#ffe27a"/>
    <path d="M32 18L44 4" fill="none" stroke-width="5"/>${face(32, 41)}`),
  applePick: icon(`
    <path d="M6 20q0-14 26-14t26 14q0 12-12 12H18Q6 32 6 20Z" fill="#8fcf7e"/>
    <path d="M30 32v12M34 32v12" fill="none"/>
    <path d="M32 46c-6-4-16-2-16 8c0 6 6 8 10 8h12c4 0 10-2 10-8c0-10-10-12-16-8Z" fill="#e87d5a"/>${face(32, 54)}`),
  lemonSqueeze: icon(`
    <path d="M12 30h40l-4 28H16Z" fill="#fff"/><path d="M14 40h36l-2 18H16Z" fill="#ffe56a"/>
    <path d="M6 14q0-8 8-8q4-6 14-2t12 10q-6 12-18 12q-16-1-16-12Z" fill="#ffe56a"/>${face(34, 44)}`),
  peachPick: icon(`
    <circle cx="16" cy="44" r="11" fill="#f9b4a0"/><circle cx="46" cy="46" r="8" fill="#fbd0c4"/>
    <path d="M30 8q8-6 14 0q-6 8-14 0Z" fill="#6fae52"/>
    <path d="M30 14c-10-5-20 5-18 17c2 10 10 15 18 15s16-5 18-15c2-12-8-22-18-17Z" fill="#f9b4a0"/>${face(30, 30)}`),
  berryOdd: icon(`
    <path d="M17 58C8 54 2 45 3 36q1-8 14-7q13-1 14 7c1 9-5 18-14 22Z" fill="#e87d5a"/>
    <path d="M47 58c-9-4-15-13-14-22q1-8 14-7q13-1 14 7c1 9-5 18-14 22Z" fill="#f4b39c"/>
    <path d="M10 29l6-2-1-6 5 4 5-4-1 6 6 2q-10 5-20 0Z" fill="#6fae52"/>
    <path d="M40 29l6-2-1-6 5 4 5-4-1 6 6 2q-10 5-20 0Z" fill="#6fae52"/>${face(17, 42)}`),
  mouseWhack: icon(`
    <circle cx="14" cy="18" r="9" fill="#d9c7b8"/><circle cx="50" cy="18" r="9" fill="#d9c7b8"/>
    <path d="M32 10c14 0 24 11 24 25 0 11-9 17-24 17S8 46 8 35c0-14 10-25 24-25Z" fill="#d9c7b8"/>
    <ellipse cx="32" cy="56" rx="24" ry="6" fill="#7a4a2b"/>${face(32, 33)}`),
  cupShuffle: icon(`
    <circle cx="46" cy="50" r="9" fill="#7a4a2b"/>
    <path d="M8 58L14 12h28l6 46Z" fill="#e87d5a"/><path d="M11 24h34" fill="none" stroke="#fff3dc"/>${face(28, 40)}`),
  milkRhythm: icon(`
    <circle cx="32" cy="32" r="26" fill="none" stroke="#e87d5a" stroke-width="4"/>
    <circle cx="32" cy="32" r="15" fill="#fff"/><ellipse cx="32" cy="40" rx="9" ry="5" fill="#f9b4a0"/>
    <g stroke="none"><circle cx="26" cy="29" r="2.3" fill="#5a3418"/><circle cx="38" cy="29" r="2.3" fill="#5a3418"/></g>`),
  berryOrder: icon(`
    <path d="M32 58C18 52 7 39 8 27q2-12 24-10q22-2 24 10c1 12-10 25-24 31Z" fill="#e87d5a"/>
    <path d="M19 21l7-3 6 4 6-4 7 3q-13 6-26 0Z" fill="#6fae52"/>
    <text x="32" y="45" text-anchor="middle" font-size="22" font-weight="900" fill="#fff3dc" stroke="#5a3418" stroke-width="3" paint-order="stroke">1</text>`),
  bakeFlip: icon(`
    <rect x="6" y="12" width="52" height="42" rx="8" fill="#b9b2a8"/>
    <circle cx="22" cy="30" r="11" fill="#f0a95b"/><circle cx="43" cy="37" r="9" fill="#fbe3b0"/>${face(22, 30)}`),
  honeyMaze: icon(`
    <path d="M8 8h48v48H8Z" fill="#fff3dc"/><path d="M8 24h28M24 40h32M40 8v16" fill="none" stroke="#7a4a2b"/>
    <ellipse cx="46" cy="48" rx="7" ry="6" fill="#f7c873"/><path d="M43 43v10M49 43v10" fill="none" stroke-width="2"/>`),
  lemonMath: icon(`
    <path d="M6 32q0-8 8-8q4-12 18-12t18 12q8 0 8 8t-8 8q-4 12-18 12T14 40q-8 0-8-8Z" fill="#ffe56a"/>
    <text x="32" y="39" text-anchor="middle" font-size="22" font-weight="900" fill="#fff3dc" stroke="#5a3418" stroke-width="3" paint-order="stroke">+</text>`),
  sliceFruit: icon(`<circle cx="22" cy="42" r="14" fill="#e8506a"/><circle cx="44" cy="40" r="14" fill="#e8506a"/><path d="M22 28Q26 10 38 6M44 26Q42 14 38 6" fill="none"/><path d="M6 58L58 8" fill="none" stroke="#fff3dc" stroke-width="4"/>${face(22, 41, '#fff3dc')}`),
  jamStir: icon(`<circle cx="32" cy="36" r="24" fill="#a8704a"/><circle cx="32" cy="36" r="17" fill="#6b5bd2"/><path d="M44 8L28 38" fill="none" stroke-width="5"/>${face(32, 38, '#fff3dc')}`),
  brickBreak: icon(`<rect x="6" y="10" width="24" height="12" rx="3" fill="#a8704a"/><rect x="34" y="10" width="24" height="12" rx="3" fill="#7a4a2b"/><rect x="6" y="25" width="24" height="12" rx="3" fill="#7a4a2b"/><circle cx="42" cy="46" r="6" fill="#f7c873"/><rect x="12" y="54" width="30" height="6" rx="3" fill="#f0a95b"/>`),
  applePour: icon(`
    <path d="M14 10h36l-5 46H19Z" fill="#fff"/><path d="M16 28h32l-3 28H19Z" fill="#e87d5a"/>${face(32, 42, '#fff3dc')}`),
  colorWord: icon(`<circle cx="32" cy="32" r="25" fill="#fff"/><path d="M32 32V7a25 25 0 0 1 25 25Z" fill="#e0443a"/><path d="M32 32h25a25 25 0 0 1-25 25Z" fill="#3b7ddd"/><path d="M32 32v25A25 25 0 0 1 7 32Z" fill="#3fa34d"/><path d="M32 32H7A25 25 0 0 1 32 7Z" fill="#e5a800"/><circle cx="32" cy="32" r="13" fill="#fff3dc"/>${face(32, 30)}`),
  cookieRun: icon(`<path d="M20 48l-6 10M44 48l6 10" fill="none" stroke-width="5"/><circle cx="32" cy="28" r="22" fill="#f0a95b"/><g fill="#7a4a2b" stroke="none"><circle cx="18" cy="16" r="3"/><circle cx="46" cy="14" r="3"/><circle cx="48" cy="34" r="3"/></g>${face(32, 28)}`),
  arrowDash: icon(`<rect x="7" y="7" width="50" height="50" rx="14" fill="#bfe3a8"/><path d="M32 15l15 17h-9v17H26V32h-9Z" fill="#fff3dc"/>`),
  balloonPop: icon(`<path d="M32 5c15 0 21 11 21 21 0 12-12 21-21 23C23 47 11 38 11 26 11 16 17 5 32 5Z" fill="#e8506a"/><path d="M32 49l-5 9h10Z" fill="#e8506a"/>${face(32, 27)}`),
  drumLane: icon(`<path d="M12 6l16 13M52 6L36 19" fill="none" stroke-width="4"/><ellipse cx="32" cy="26" rx="23" ry="9" fill="#fff3dc"/><path d="M9 26v20q0 11 23 11t23-11V26q0 9-23 9T9 26Z" fill="#f6a5c0"/>${face(32, 44)}`),
  cakeSlot: icon(`<rect x="5" y="12" width="48" height="40" rx="10" fill="#e87d5a"/><rect x="10" y="19" width="12" height="24" rx="3" fill="#fff"/><rect x="25" y="19" width="12" height="24" rx="3" fill="#fff"/><rect x="40" y="19" width="9" height="24" rx="3" fill="#fff"/><path d="M58 18v16" fill="none" stroke-width="5"/><g stroke="none"><circle cx="16" cy="31" r="3.5" fill="#e8506a"/><circle cx="31" cy="31" r="3.5" fill="#e8506a"/></g>`),
  hayHanoi: icon(`<path d="M32 6v46" fill="none" stroke-width="5"/><rect x="6" y="50" width="52" height="9" rx="4" fill="#a8704a"/><rect x="14" y="38" width="36" height="11" rx="5" fill="#f7c873"/><rect x="20" y="26" width="24" height="11" rx="5" fill="#f0a95b"/><rect x="26" y="14" width="12" height="11" rx="5" fill="#e87d5a"/>`),
  jarMatch: icon(`<rect x="5" y="22" width="25" height="32" rx="9" fill="#e8506a"/><rect x="34" y="22" width="25" height="32" rx="9" fill="#6b5bd2"/><rect x="8" y="13" width="19" height="10" rx="3" fill="#fff3dc"/><rect x="37" y="13" width="19" height="10" rx="3" fill="#fff3dc"/><g stroke="none" fill="#fff3dc"><circle cx="13" cy="36" r="2"/><circle cx="22" cy="36" r="2"/><circle cx="42" cy="36" r="2"/><circle cx="51" cy="36" r="2"/></g>`),
  sugarSlide: icon(`<rect x="5" y="5" width="25" height="25" rx="7" fill="#f6a5c0"/><rect x="34" y="5" width="25" height="25" rx="7" fill="#bfe3a8"/><rect x="5" y="34" width="25" height="25" rx="7" fill="#cfeaf2"/><g fill="#5a3418" stroke="none" font-size="17" font-weight="700" text-anchor="middle"><text x="17.500" y="24">1</text><text x="46.500" y="24">2</text><text x="17.500" y="53">3</text></g>`),
  cherryShadow: icon(`<circle cx="42" cy="40" r="15" fill="#5a3418" opacity=".3" stroke="none"/><path d="M26 28Q28 10 46 8" fill="none" stroke-width="4"/><path d="M44 8q8-4 12 2q-8 5-12-2Z" fill="#6fae52"/><circle cx="26" cy="42" r="16" fill="#e8506a"/>${face(26, 41)}`),
  icingTrace: icon(`<path d="M6 54q9-18 18 0t18 0t16-8" fill="none" stroke="#e87d5a" stroke-width="7"/><path d="M34 4l24 10l-10 17l-22-14Z" fill="#fff3dc"/><path d="M34 4l-9 14" fill="none" stroke-width="5"/>`),
  peachSeesaw: icon(`<path d="M5 46L59 34" fill="none" stroke-width="6"/><path d="M26 60l6-20l7 20Z" fill="#f0a95b"/><circle cx="19" cy="28" r="13" fill="#f9b4a0"/><g stroke="none" fill="#5a3418"><circle cx="14" cy="27" r="2"/><circle cx="24" cy="27" r="2"/></g><path d="M15 33q4 3 8 0" fill="none" stroke-width="2"/>`),
  cloudHop: icon(`<path d="M8 54a10 10 0 0 1 0-20q3-14 19-12t16 14a9 9 0 0 1 0 18Z" fill="#fff"/>${face(27, 42)}<path d="M50 20V6M44 12l6-6l6 6" fill="none" stroke-width="3.5"/>`),
  grapeWash: icon(`<circle cx="18" cy="44" r="10" fill="#8a5fd1"/><circle cx="38" cy="44" r="10" fill="#8a5fd1"/><circle cx="28" cy="54" r="8" fill="#8a5fd1"/><rect x="26" y="6" width="32" height="24" rx="9" fill="#ffe27a"/><g fill="#f0a95b" stroke="none"><circle cx="35" cy="14" r="2.500"/><circle cx="48" cy="22" r="2.500"/></g><g stroke="none"><circle cx="37" cy="19" r="2" fill="#5a3418"/><circle cx="47" cy="19" r="2" fill="#5a3418"/></g><path d="M10 14l3 3M6 22l4 1M14 8l1 4" fill="none" stroke="#9fd0e4" stroke-width="3"/>`),
  grapeStomp: icon(`<path d="M8 34h48l-5 22H13Z" fill="#c98f56"/><path d="M8 34h48" fill="none"/><ellipse cx="32" cy="34" rx="24" ry="6" fill="#8a5fd1"/><path d="M22 8q0-6 10-6t10 6q2 14-4 20H26q-6-6-4-20Z" fill="#fbe3b0"/><g fill="#fbe3b0"><circle cx="24" cy="6" r="3"/><circle cx="32" cy="3" r="3"/><circle cx="40" cy="6" r="3"/></g>${face(32, 46, '#fff3dc')}`),
  sugarClaw: icon(`<path d="M32 3v15M19 18h26M21 18q-7 14 5 22M43 18q7 14-5 22" fill="none" stroke-width="4"/><path d="M17 51l8 5V46ZM47 51l-8 5V46Z" fill="#f6a5c0"/><circle cx="32" cy="51" r="9" fill="#f9b4a0"/>`),
}

export const RECIPE_ICONS: Readonly<Record<RecipeId, string>> = {
  bun: icon(`
    <path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/>
    <path d="M20 23q5-4 11-3" fill="none" stroke="#fff3dc"/>${face(32, 36)}`),
  baguette: icon(`
    <rect x="3" y="21" width="58" height="26" rx="13" transform="rotate(-18 32 34)" fill="#f0a95b"/>
    <path d="M13 34l5 7M46 21l5 7" fill="none" stroke="#fbe3b0" stroke-width="4"/>${face(32, 32)}`),
  chocoBread: icon(`
    <path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/>
    <path d="M13 27q7-12 19-12t19 12q-5 7-10 0q-4 9-10 1q-6 8-9-1q-4 6-9 0Z" fill="#7a4a2b"/>${face(32, 40)}`),
  pineappleBun: icon(`
    <path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/>
    <path d="M10 33q6-18 22-18t22 18q-22 9-44 0Z" fill="#f7c873"/>
    <path d="M19 21l16 15M32 16l16 15M45 21L29 36M32 16L16 31" fill="none" stroke-width="2"/>${face(32, 41)}`),
  croissant: icon(`
    <path d="M4 48q0-14 13-17l6 19q-9 7-19-2ZM60 48q0-14-13-17l-6 19q9 7 19-2Z" fill="#f0a95b"/>
    <path d="M14 34q4-18 18-18t18 18l-7 19q-11 5-22 0Z" fill="#f7c873"/>
    <path d="M22 21l3 8M42 21l-3 8" fill="none"/>${face(32, 37)}`),
  strawberryBread: icon(`
    <path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/>
    <path d="M13 27q7-12 19-12t19 12q-5 7-10 0q-4 9-10 1q-6 8-9-1q-4 6-9 0Z" fill="#f6a5c0"/>
    <path d="M32 24q-9-5-8-12 8-5 16 0 1 7-8 12Z" fill="#e87d5a"/>${face(32, 40)}`),
  sponge: icon(`
    <rect x="9" y="25" width="46" height="30" rx="8" fill="#f7c873"/>
    <path d="M9 33q0-12 12-12h22q12 0 12 12q-6 7-11 0q-6 7-12 0q-6 7-12 0q-5 7-11 0Z" fill="#fff"/>
    <circle cx="32" cy="15" r="7" fill="#e87d5a"/>${face(32, 43)}`),
  chocoCake: icon(`
    <rect x="9" y="25" width="46" height="30" rx="8" fill="#a8704a"/>
    <path d="M9 33q0-12 12-12h22q12 0 12 12q-6 7-11 0q-6 7-12 0q-6 7-12 0q-5 7-11 0Z" fill="#5a3418"/>
    <circle cx="32" cy="15" r="7" fill="#e87d5a"/>${face(32, 43, '#fff3dc')}`),
  brownie: icon(`
    <path d="M8 24l10-10h38v30L46 55H8Z" fill="#7a4a2b"/>
    <path d="M8 24h38v31M46 24l10-10" fill="none"/>
    <g fill="#f7c873" stroke="none"><circle cx="24" cy="19" r="2.5"/><circle cx="37" cy="18" r="2.5"/><circle cx="46" cy="19" r="2"/></g>
    ${face(27, 37, '#fff3dc')}`),
  strawberryCake: icon(`
    <rect x="9" y="25" width="46" height="30" rx="8" fill="#f6a5c0"/>
    <path d="M9 33q0-12 12-12h22q12 0 12 12q-6 7-11 0q-6 7-12 0q-6 7-12 0q-5 7-11 0Z" fill="#fff"/>
    <g fill="#e87d5a"><path d="M20 23q-8-5-6-10 6-4 12 0 2 5-6 10ZM44 23q-8-5-6-10 6-4 12 0 2 5-6 10ZM32 20q-8-6-6-11 6-4 12 0 2 5-6 11Z"/></g>
    ${face(32, 43)}`),
  milkToast: icon(`
    <path d="M11 30q-9-17 8-19q6-7 13 0q7-7 13 0q17 2 8 19v25H11Z" fill="#f0a95b"/>
    <path d="M18 29q-3-9 6-9q8-5 16 0q9 0 6 9v19H18Z" fill="#fff3dc"/>${face(32, 33)}`),
  pudding: icon(`
    <path d="M17 20h30l9 32H8Z" fill="#f7c873"/>
    <path d="M17 20h30l3 11q-4 6-8 0q-5 9-10 1q-5 7-10 0q-4 5-8-1Z" fill="#a8704a"/>
    <path d="M5 55h54" fill="none" stroke-width="5"/>${face(32, 41)}`),
  honeyBread: icon(`
    <path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/>
    <path d="M14 26q8-11 18-11t18 11q-6 8-11 1q-5 8-11 1q-7 7-14-2Z" fill="#ffdd55"/>
    <path d="M22 17l20 8M30 15l16 7" fill="none" stroke-width="2"/>${face(32, 40)}`),
  honeyCake: icon(`
    <rect x="9" y="19" width="46" height="36" rx="8" fill="#f7c873"/>
    <path d="M9 30v-3q0-8 8-8h30q8 0 8 8v3Z" fill="#a8704a"/>
    <path d="M45 10l9-6" fill="none" stroke-width="5"/><ellipse cx="40" cy="14" rx="8" ry="6" fill="#ffdd55"/>${face(32, 40)}`),
  berryMilkCake: icon(`
    <rect x="9" y="25" width="46" height="30" rx="8" fill="#fff"/>
    <path d="M9 47h46" fill="none" stroke="#f6a5c0" stroke-width="5"/>
    <path d="M32 25q-13-7-9-16q9-5 18 0q4 9-9 16Z" fill="#e87d5a"/>
    <path d="M26 8q6-6 12 0q-6 4-12 0Z" fill="#6fae52"/>${face(32, 36)}`),
  festivalCake: icon(`
    <rect x="19" y="18" width="26" height="17" rx="6" fill="#f6a5c0"/>
    <rect x="8" y="32" width="48" height="26" rx="8" fill="#fff3dc"/>
    <path d="M32 18V9" fill="none"/><path d="M32 3q6 6 0 8q-6-2 0-8Z" fill="#f0a95b"/>
    <g stroke-width="2"><circle cx="16" cy="32" r="4" fill="#7a4a2b"/><circle cx="48" cy="32" r="4" fill="#ffdd55"/></g>${face(32, 43)}`),
  butterCookie: icon(`<circle cx="32" cy="33" r="25" fill="#f7c873"/><g fill="#c98f56" stroke="none"><circle cx="18" cy="22" r="3"/><circle cx="46" cy="24" r="3"/><circle cx="32" cy="55" r="3"/></g>${face(32, 34)}`),
  butterRoll: icon(`<path d="M6 40c0-14 11-24 26-24s26 10 26 24q0 12-26 12T6 40Z" fill="#f0a95b"/><path d="M22 34q10-10 20 0q-6 8-14 3" fill="none" stroke="#ffe27a" stroke-width="5"/>${face(32, 42)}`),
  butterToast: icon(`<path d="M11 30q-9-17 8-19q6-7 13 0q7-7 13 0q17 2 8 19v25H11Z" fill="#f0a95b"/><rect x="19" y="24" width="26" height="12" rx="3" fill="#ffe27a"/>${face(32, 45)}`),
  appleBread: icon(`<path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/><circle cx="44" cy="26" r="7" fill="#e87d5a"/>${face(30, 39)}`),
  lemonCookie: icon(`<circle cx="32" cy="33" r="25" fill="#ffe56a"/><path d="M32 8v50M7 33h50" fill="none" stroke="#fff3dc" stroke-width="2" opacity=".7"/>${face(32, 34)}`),
  applePie: icon(`<path d="M4 38q0-18 28-18t28 18q0 18-28 18T4 38Z" fill="#f0a95b"/><path d="M14 30l36 16M26 24l28 14M10 40l30 14M42 24l-26 26" fill="none" stroke="#fff3dc" stroke-width="3"/>${face(32, 42)}`),
  peachTart: icon(`<path d="M6 34h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="34" rx="26" ry="9" fill="#fff3dc"/><circle cx="32" cy="26" r="13" fill="#f9b4a0"/>${face(32, 27)}`),
  lemonCake: icon(`<rect x="7" y="24" width="50" height="32" rx="9" fill="#fff3dc"/><path d="M7 34q0-10 10-10h30q10 0 10 10q-5 8-10 0q-5 8-10 0q-5 8-10 0q-5 8-10 0Z" fill="#ffe56a"/>${face(32, 46)}`),
  peachCream: icon(`<rect x="8" y="30" width="48" height="26" rx="8" fill="#fff"/><path d="M8 44h48" fill="none" stroke="#f9b4a0" stroke-width="5"/><circle cx="32" cy="22" r="11" fill="#f9b4a0"/>${face(32, 49)}`),
  fruitTart: icon(`<path d="M6 36h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#fff3dc"/><circle cx="20" cy="28" r="9" fill="#e87d5a"/><circle cx="44" cy="28" r="9" fill="#ffe56a"/><circle cx="32" cy="22" r="9" fill="#f9b4a0"/>${face(32, 48)}`),
  butterCake: icon(`<rect x="7" y="22" width="50" height="32" rx="9" fill="#ffe27a"/><path d="M7 32q0-10 10-10h30q10 0 10 10Z" fill="#f0a95b"/>${face(32, 43)}`),
  honeyCroissant: icon(`<path d="M4 48q0-14 13-17l6 19q-9 7-19-2ZM60 48q0-14-13-17l-6 19q9 7 19-2Z" fill="#f0a95b"/><path d="M14 34q4-18 18-18t18 18l-7 19q-11 5-22 0Z" fill="#ffdd55"/>${face(32, 37)}`),
  rainbowBun: icon(`<path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/><path d="M11 32q4-15 21-15t21 15q-21 7-42 0Z" fill="#e87d5a"/><path d="M13 38q4-11 19-11t19 11q-19 6-38 0Z" fill="#f7c873"/><path d="M16 44q3-8 16-8t16 8q-16 5-32 0Z" fill="#bfe3a8"/>${face(32, 46)}`),
  starCookie: icon(`<path d="M32 4l9 18 20 3-14 14 3 20-18-10-18 10 3-20L3 25l20-3Z" fill="#f7c873"/><g fill="#fff3dc" stroke="none"><circle cx="20" cy="27" r="2"/><circle cx="44" cy="28" r="2"/><circle cx="32" cy="50" r="2"/></g>${face(32, 33)}`),
  moonCake: icon(`<rect x="9" y="25" width="46" height="30" rx="8" fill="#dce4ff"/><path d="M9 33q0-12 12-12h22q12 0 12 12q-6 7-11 0q-6 7-12 0q-6 7-12 0q-5 7-11 0Z" fill="#fff"/><path d="M38 8a9 9 0 1 0 6 14a7 7 0 0 1-6-14Z" fill="#ffdd55"/>${face(32, 43)}`),
  dreamCake: icon(`<rect x="19" y="18" width="26" height="17" rx="6" fill="#dce4ff"/><rect x="8" y="32" width="48" height="26" rx="8" fill="#fff3dc"/><path d="M8 44h48" fill="none" stroke="#e87d5a" stroke-width="3"/><path d="M32 18V9" fill="none"/><path d="M32 2l3 5 5 1-4 4 1 5-5-3-5 3 1-5-4-4 5-1Z" fill="#ffdd55" stroke-width="2"/>${face(32, 50)}`),
  honeyPudding: icon(`<path d="M10 24h44l-5 30H15Z" fill="#f7c873"/><path d="M10 24q0-10 22-10t22 10q-6 7-11 0q-5 8-11 0q-6 8-11 0q-5 7-11 0Z" fill="#ffdd55"/>${face(32, 41)}`),
  strawberryTart: icon(`<path d="M6 36h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#fff3dc"/><circle cx="20" cy="27" r="8" fill="#e87d5a"/><circle cx="44" cy="27" r="8" fill="#e87d5a"/><circle cx="32" cy="21" r="8" fill="#e87d5a"/>${face(32, 48)}`),
  honeyToast: icon(`<path d="M11 30q-9-17 8-19q6-7 13 0q7-7 13 0q17 2 8 19v25H11Z" fill="#f0a95b"/><rect x="19" y="24" width="26" height="12" rx="3" fill="#ffdd55"/>${face(32, 45)}`),
  appleCake: icon(`<rect x="7" y="24" width="50" height="32" rx="9" fill="#fff3dc"/><path d="M7 34q0-10 10-10h30q10 0 10 10Z" fill="#e87d5a"/><circle cx="32" cy="20" r="8" fill="#e87d5a"/><path d="M32 12q2-6 6-6" fill="none"/>${face(32, 46)}`),
  lemonTart: icon(`<path d="M6 36h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#ffe56a"/><path d="M18 36h28" fill="none" stroke="#fff3dc" stroke-width="2"/><ellipse cx="32" cy="22" rx="11" ry="8" fill="#ffe56a"/>${face(32, 48)}`),
  peachToast: icon(`<path d="M11 30q-9-17 8-19q6-7 13 0q7-7 13 0q17 2 8 19v25H11Z" fill="#f0a95b"/><circle cx="32" cy="28" r="10" fill="#f9b4a0"/>${face(32, 46)}`),
  stardustBun: icon(`<path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/><g fill="#ffdd55" stroke-width="2"><path d="M20 24l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z"/><path d="M46 22l2 3 3 1-2 2 1 3-4-2-4 2 1-3-2-2 3-1Z"/></g>${face(32, 42)}`),
  rainbowCake: icon(`<rect x="7" y="22" width="50" height="34" rx="9" fill="#fff3dc"/><path d="M7 32h50" stroke="#e87d5a" stroke-width="5" fill="none"/><path d="M7 38h50" stroke="#f7c873" stroke-width="5" fill="none"/><path d="M7 44h50" stroke="#bfe3a8" stroke-width="5" fill="none"/><path d="M16 22q16-14 32 0" fill="none" stroke="#f6a5c0" stroke-width="4"/>${face(32, 50)}`),
  moonCroissant: icon(`<path d="M4 48q0-14 13-17l6 19q-9 7-19-2ZM60 48q0-14-13-17l-6 19q9 7 19-2Z" fill="#f0a95b"/><path d="M14 34q4-18 18-18t18 18l-7 19q-11 5-22 0Z" fill="#dce4ff"/><path d="M40 8a8 8 0 1 0 5 12a6 6 0 0 1-5-12Z" fill="#ffdd55" stroke-width="2"/>${face(32, 37)}`),
  cherryBread: icon(`<path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/><circle cx="32" cy="16" r="9" fill="#e8506a"/><path d="M32 8q2-5 7-6" fill="none"/>${face(32, 40)}`),
  cherryCookie: icon(`<circle cx="32" cy="33" r="25" fill="#f7c873"/><circle cx="32" cy="18" r="8" fill="#e8506a"/><g fill="#c98f56" stroke="none"><circle cx="16" cy="34" r="3"/><circle cx="48" cy="34" r="3"/></g>${face(32, 38)}`),
  cherryTart: icon(`<path d="M6 36h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#fff3dc"/><circle cx="20" cy="27" r="8" fill="#e8506a"/><circle cx="44" cy="27" r="8" fill="#e8506a"/><circle cx="32" cy="21" r="8" fill="#e8506a"/>${face(32, 48)}`),
  cherryCake: icon(`<rect x="7" y="26" width="50" height="30" rx="9" fill="#fff3dc"/><path d="M7 36q0-10 10-10h30q10 0 10 10q-5 8-10 0q-5 8-10 0q-5 8-10 0q-5 8-10 0Z" fill="#f6a5c0"/><circle cx="32" cy="17" r="9" fill="#e8506a"/><path d="M32 8q2-5 8-6" fill="none"/>${face(32, 46)}`),
  blueberryMuffin: icon(`<path d="M12 36h40l-5 20H17Z" fill="#d9a066"/><path d="M8 36q-2-22 24-22t24 22q-24 6-48 0Z" fill="#8e82e8"/><g fill="#6b5bd2" stroke="none"><circle cx="20" cy="28" r="3"/><circle cx="44" cy="27" r="3"/></g>${face(32, 44)}`),
  blueberryToast: icon(`<path d="M11 30q-9-17 8-19q6-7 13 0q7-7 13 0q17 2 8 19v25H11Z" fill="#f0a95b"/><rect x="19" y="24" width="26" height="12" rx="3" fill="#6b5bd2"/>${face(32, 45)}`),
  blueberryRoll: icon(`<path d="M6 40c0-14 11-24 26-24s26 10 26 24q0 12-26 12T6 40Z" fill="#f0a95b"/><path d="M22 34q10-10 20 0q-6 8-14 3" fill="none" stroke="#6b5bd2" stroke-width="5"/>${face(32, 44)}`),
  blueberryCake: icon(`<rect x="7" y="24" width="50" height="32" rx="9" fill="#fff3dc"/><path d="M7 34q0-10 10-10h30q10 0 10 10q-5 8-10 0q-5 8-10 0q-5 8-10 0q-5 8-10 0Z" fill="#6b5bd2"/><circle cx="24" cy="18" r="6" fill="#8e82e8"/><circle cx="40" cy="18" r="6" fill="#8e82e8"/>${face(32, 46)}`),
  berryParfait: icon(`<rect x="8" y="28" width="48" height="28" rx="8" fill="#fff"/><path d="M8 44h48" fill="none" stroke="#6b5bd2" stroke-width="5"/><circle cx="22" cy="20" r="8" fill="#e87d5a"/><circle cx="42" cy="20" r="8" fill="#6b5bd2"/>${face(32, 37)}`),
  grapeBun: icon(`<path d="M6 44c0-17 11-29 26-29s26 12 26 29q0 10-26 10T6 44Z" fill="#f0a95b"/><g fill="#8a5fd1"><circle cx="24" cy="22" r="5.500"/><circle cx="36" cy="20" r="5.500"/><circle cx="30" cy="29" r="5.500"/></g>${face(32, 43)}`),
  grapeScone: icon(`<path d="M8 46q0-26 24-30q24 4 24 30q-24 10-48 0Z" fill="#e8b873"/><g fill="#8a5fd1" stroke="none"><circle cx="22" cy="34" r="3.500"/><circle cx="42" cy="32" r="3.500"/><circle cx="32" cy="26" r="3.500"/></g>${face(32, 43)}`),
  grapeTart: icon(`<path d="M6 36h52l-6 20H12Z" fill="#d9a066"/><ellipse cx="32" cy="36" rx="26" ry="9" fill="#fff3dc"/><g fill="#8a5fd1"><circle cx="20" cy="29" r="7"/><circle cx="44" cy="29" r="7"/><circle cx="32" cy="24" r="7"/></g><path d="M32 17q4-6 10-5" fill="none"/>${face(32, 46)}`),
  grapeCake: icon(`<rect x="7" y="26" width="50" height="30" rx="9" fill="#fff3dc"/><path d="M7 36q0-10 10-10h30q10 0 10 10q-5 8-10 0q-5 8-10 0q-5 8-10 0q-5 8-10 0Z" fill="#d7c4f2"/><g fill="#8a5fd1"><circle cx="24" cy="19" r="7"/><circle cx="40" cy="19" r="7"/><circle cx="32" cy="11" r="6"/></g>${face(32, 46)}`),
  grapeJelly: icon(`<path d="M14 18h36l-4 36q0 4-4 4H22q-4 0-4-4Z" fill="#c9b0f0"/><ellipse cx="32" cy="18" rx="18" ry="6" fill="#8a5fd1"/><circle cx="32" cy="12" r="6" fill="#8a5fd1"/>${face(32, 40)}`),
  orchardCake: icon(`<rect x="19" y="18" width="26" height="17" rx="6" fill="#f9b4a0"/><rect x="8" y="32" width="48" height="26" rx="8" fill="#fff3dc"/><circle cx="24" cy="14" r="6" fill="#e8506a"/><circle cx="34" cy="10" r="6" fill="#6b5bd2"/><circle cx="42" cy="15" r="6" fill="#e87d5a"/><path d="M8 44h48" fill="none" stroke="#ffe56a" stroke-width="3"/>${face(32, 50)}`),
  butterChocoRoll: icon(`<path d="M6 40c0-14 11-24 26-24s26 10 26 24q0 12-26 12T6 40Z" fill="#f0a95b"/><path d="M20 34q12-12 24 0q-8 10-16 3" fill="none" stroke="#7a4a2b" stroke-width="6"/>${face(32, 44)}`),
  marshmallowCookie: icon(`<circle cx="32" cy="32" r="25" fill="#f0a95b"/><rect x="17" y="19" width="30" height="24" rx="10" fill="#fff"/>${face(32, 30)}`),
  cloudBun: icon(`<path d="M9 46a11 11 0 0 1 2-20q2-13 16-11q9-8 19 1q11 3 10 17a11 11 0 0 1-5 13Z" fill="#fbe3b0"/>${face(32, 36)}`),
  sugarDonut: icon(`<circle cx="32" cy="32" r="26" fill="#f0a95b"/><path d="M32 7a25 25 0 0 1 25 25q-5 9-12 3q-6 9-13 1q-7 8-13-1q-7 6-12-3A25 25 0 0 1 32 7Z" fill="#f6a5c0"/><circle cx="32" cy="32" r="8" fill="#fff3dc"/><g fill="#fff" stroke="none"><circle cx="18" cy="20" r="2"/><circle cx="46" cy="22" r="2"/><circle cx="24" cy="12" r="2"/></g>${face(32, 51)}`),
  sugarCookie: icon(`<circle cx="32" cy="32" r="25" fill="#f7c873"/><path d="M16 38q16 16 32 0" fill="none" stroke="#fff" stroke-width="5"/>${face(32, 26)}`),
  cottonCake: icon(`<rect x="7" y="28" width="50" height="28" rx="10" fill="#fff"/><path d="M13 30a9 9 0 0 1 6-15q4-7 12-3q8-3 12 3a9 9 0 0 1 8 15Z" fill="#fff"/><path d="M7 42h50" fill="none" stroke="#f6a5c0" stroke-width="4"/>${face(32, 22)}`),
  skyCake: icon(`<path d="M32 1l3 6l6 1l-4 4l2 6l-7-3l-7 3l2-6l-4-4l6-1Z" fill="#ffdd55" stroke-width="2"/><rect x="15" y="18" width="34" height="16" rx="7" fill="#cfeaf2"/><rect x="6" y="32" width="52" height="26" rx="9" fill="#fff"/><path d="M6 44h52" fill="none" stroke="#f6a5c0" stroke-width="4"/>${face(32, 25)}`),
}

export const PERK_ICONS: Readonly<Record<'sweetSign' | 'magicOven', string>> = {
  sweetSign: icon(`<path d="M30 30v26M34 30v26" fill="none" stroke-width="5"/><rect x="6" y="8" width="52" height="28" rx="9" fill="#f7c873"/><path d="M44 12l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="#fff3dc" stroke-width="2"/>${face(26, 22)}`),
  magicOven: icon(`<path d="M8 28q0-14 24-14t24 14v24q0 6-6 6H14q-6 0-6-6Z" fill="#e87d5a"/><rect x="16" y="32" width="32" height="18" rx="8" fill="#5a3418"/><path d="M32 4l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1Z" fill="#ffdd55" stroke-width="2"/>${face(32, 41, '#fff3dc')}`),
}
