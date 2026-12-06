// 可購買的島嶼裝飾：以底部中央為原點，約 48×48；島上與卡片共用同一張圖
import { DECORATIONS, type DecorationId } from '../data/decorations'
import { at, flower } from './decor'

const LINE = 'stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

const ART: Readonly<Record<DecorationId, string>> = {
  flowerbed: `
    ${flower([-13, -12], '#e87d5a', 1)}${flower([0, -17], '#fff', 2)}${flower([13, -12], '#f6a5c0', 3)}
    <path d="M-23-10h46l-4 12h-38Z" fill="#a8704a"/>`,
  mailbox: `
    <path d="M0 2v-16" fill="none" stroke-width="7"/>
    <path d="M-15-13v-17a15 14 0 0 1 30 0v17Z" fill="#e87d5a"/>
    <path d="M-7-29h14" fill="none"/><rect x="-7" y="-24" width="14" height="8" rx="2" fill="#fff3dc" stroke-width="2"/>`,
  lamp: `
    <path d="M0 0v-34M-8 1h16" fill="none" stroke-width="5"/>
    <circle cy="-40" r="14" fill="#f7c873" opacity=".35" stroke="none"/>
    <path d="M-8-34l-2-12h20l-2 12Z" fill="#f7c873"/><path d="M-13-46q13-12 26 0Z" fill="#7a4a2b"/>`,
  bench: `
    <path d="M-20 3v-12M20 3v-12M-20-12v-13M20-12v-13" fill="none"/>
    <rect x="-24" y="-28" width="48" height="9" rx="4" fill="#f0a95b"/>
    <rect x="-26" y="-13" width="52" height="9" rx="4" fill="#d9a066"/>`,
  balloons: `
    <path d="M0 2q-4-14-12-22M0 2q2-18 0-30M0 2q5-12 13-20" fill="none" stroke-width="1.5"/>
    <g class="bob"><ellipse cx="-13" cy="-28" rx="9" ry="11" fill="#f6a5c0"/><ellipse cx="14" cy="-28" rx="9" ry="11" fill="#bfe3a8"/>
    <ellipse cy="-37" rx="10" ry="12" fill="#f7c873"/></g>`,
  fountain: `
    <path class="sway" d="M0-22q-3-20-15-12M0-22q3-20 15-12M0-22v-18" fill="none" stroke="#6fb8d6"/>
    <path d="M-6-8v-14h12v14Z" fill="#fff3dc"/>
    <path d="M-26-11h52q-4 14-26 14t-26-14Z" fill="#fff3dc"/>
    <ellipse cy="-11" rx="26" ry="6" fill="#cfeaf2"/>`,
  rainbowArch: `
    <path d="M-26 2v-20a26 26 0 0 1 52 0v20h-10v-20a16 16 0 0 0-32 0v20Z" fill="#e87d5a"/>
    <path d="M-16 2v-20a16 16 0 0 1 32 0v20h-6v-20a10 10 0 0 0-20 0v20Z" fill="#f7c873"/>
    <path d="M-10 2v-20a10 10 0 0 1 20 0v20h-4v-20a6 6 0 0 0-12 0v20Z" fill="#bfe3a8" stroke-width="2"/>`,
  starLantern: `
    <path d="M0 2v-30" fill="none" stroke-width="5"/>
    <circle cy="-42" r="17" fill="#ffdd55" opacity=".3" stroke="none"/>
    <path d="M0-56l6 12 13 2-9 9 2 13-12-6-12 6 2-13-9-9 13-2Z" fill="#ffdd55"/>`,
  sunflower: `<path d="M0 2v-30" fill="none" stroke-width="4"/><path d="M0-12q-12-2-12-10q10 0 12 10ZM0-8q12-2 12-10q-10 0-12 10Z" fill="#8fcf7e" stroke-width="2"/><g class="sway"><circle cy="-36" r="13" fill="#ffdd55"/><circle cy="-36" r="6" fill="#7a4a2b"/></g>`,
  signpost: `<path d="M0 2v-44" fill="none" stroke-width="6"/><path d="M-4-38h22l6 6l-6 6H-4Z" fill="#f0a95b"/><path d="M4-22h-22l-6 6l6 6H4Z" fill="#d9a066"/>`,
  picnic: `<path d="M-26-2l6-14h40l6 14Z" fill="#e87d5a"/><path d="M-14-14l-3 12M0-14v12M14-14l3 12" fill="none" stroke="#fff3dc" stroke-width="3"/><circle cx="-6" cy="-18" r="6" fill="#f0a95b"/><circle cx="10" cy="-19" r="5" fill="#f6a5c0"/>`,
  scarecrow: `<path d="M0 2v-38M-20-24h40" fill="none" stroke-width="5"/><circle cy="-42" r="10" fill="#f7dca0"/><path d="M-12-48q12-14 24 0Z" fill="#f0a95b"/><circle cx="-3" cy="-42" r="1.5" fill="#5a3418"/><circle cx="3" cy="-42" r="1.5" fill="#5a3418"/>`,
  pond: `<ellipse cy="-4" rx="28" ry="11" fill="#cfeaf2"/><ellipse cx="-8" cy="-5" rx="7" ry="3" fill="#8fcf7e" stroke-width="2"/><g class="bob"><circle cx="-8" cy="-12" r="5" fill="#8fcf7e" stroke-width="2"/></g>`,
  crystalTree: `<path d="M-4 2v-18h8v18Z" fill="#a8704a"/><path d="M0-60l14 22l-8 20H-6l-8-20Z" fill="#cfeaf2"/><path d="M-14-38l-12 10l8 12ZM14-38l12 10l-8 12Z" fill="#f6a5c0" stroke-width="2"/>`,
  starTent: `<path d="M-28 2L0-40L28 2Z" fill="#5a5ea0"/><path d="M-6 2l6-20l6 20Z" fill="#fff3dc" stroke-width="2"/><path d="M-12-14l2 4l4 1l-3 3l1 4l-4-2l-4 2l1-4l-3-3l4-1Z" fill="#ffdd55" stroke-width="1.5"/>`,
}

export function decorationLayer(owned: readonly DecorationId[]): string {
  return `<g ${LINE}>${owned.map((id) => at(DECORATIONS[id].at, ART[id], 0.85)).join('')}</g>`
}

export function decorationIcon(id: DecorationId): string {
  return `<svg class="icon" viewBox="-32 -56 64 64" aria-hidden="true"><g ${LINE}>${ART[id]}</g></svg>`
}
