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

export const MATERIAL_ICONS: Readonly<Record<MaterialId, string>> = { dough: DOUGH, flour: FLOUR, chocolate: CHOCOLATE }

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
  chocolateCatch: icon(`
    <circle cx="20" cy="14" r="8" fill="#7a4a2b"/><circle cx="46" cy="19" r="7" fill="#7a4a2b"/>
    <path d="M7 32h50l-7 25H14Z" fill="#f0a95b"/>${face(32, 42)}`),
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
}
