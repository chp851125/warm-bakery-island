// 其他島嶼的底圖、地點插圖與碼頭選單縮圖：座標與主島共用 360×480
import type { IslandId } from '../data/islands'
import { building } from './art'
import { at, bush, DOCK, flower, tree, wave, WAVES } from './decor'

const LINE = 'stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

type Point = readonly [number, number]

// 三座島的島形各不相同：農場＝方正梯田、莓果＝波浪圓、可可＝腰豆形（缺口在右側）
const scallop = (rx: number, ry: number, n: number, bump: number) => {
  const pt = (a: number, k = 0): Point => [180 + (rx + k) * Math.cos(a), 250 + (ry + k) * Math.sin(a)]
  let d = ''
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2
    const [x0, y0] = pt(a0)
    const [cx, cy] = pt(a0 + Math.PI / n, bump * 2)
    const [x1, y1] = pt(a0 + (2 * Math.PI) / n)
    d += (i ? '' : `M${x0.toFixed(0)} ${y0.toFixed(0)}`) + `Q${cx.toFixed(0)} ${cy.toFixed(0)} ${x1.toFixed(0)} ${y1.toFixed(0)}`
  }
  return d + 'Z'
}
const SHAPES = {
  farm: {
    shore: 'M76 48H296Q342 48 342 94V396Q342 452 290 452H76Q28 452 28 404V96Q28 48 76 48Z',
    land: 'M82 64H290Q326 64 326 98V394Q326 438 288 438H82Q44 438 44 402V100Q44 64 82 64Z',
  },
  berry: { shore: scallop(150, 196, 12, 14), land: scallop(136, 182, 12, 12) },
  cocoa: {
    shore: 'M60 90C110 30 230 36 290 70C340 100 320 170 292 200C262 230 262 250 296 270C350 310 350 390 290 428C230 466 110 466 60 420C10 372 14 296 30 240C16 180 20 130 60 90Z',
    land: 'M74 110C118 62 226 66 276 92C312 112 298 166 272 194C240 226 244 262 280 286C322 318 320 380 274 410C222 444 120 446 78 406C38 366 42 300 54 244C42 192 42 144 74 110Z',
  },
  // 雲朵島：大朵的蓬蓬雲
  cloud: { shore: scallop(150, 190, 8, 26), land: scallop(136, 176, 8, 22) },
  // 果園島：愛心形
  orchard: {
    shore: 'M180 120C150 40 40 60 40 170C40 290 160 380 180 452C200 380 320 290 320 170C320 60 210 40 180 120Z',
    land: 'M180 132C154 62 60 80 60 172C60 280 168 362 180 430C192 362 300 280 300 172C300 80 206 62 180 132Z',
  },
} as const

const ground = (grass: string, shape: { shore: string; land: string }, body: string, shore = '#f7dca0') => `
<svg class="island-bg" viewBox="0 0 360 480" aria-hidden="true">
  <g ${LINE}>
    ${WAVES.map(wave).join('')}
    <path d="${shape.shore}" fill="${shore}"/>
    <path d="${shape.land}" fill="${grass}"/>
    ${body}
    ${DOCK}
  </g>
</svg>`

const wheat = (p: Point) => at(p, `
  <path d="M-12 8v-16M0 8v-22M12 8v-16" fill="none"/>
  <ellipse cx="-12" cy="-12" rx="4" ry="7" fill="#f7c873"/><ellipse cy="-18" rx="4" ry="7" fill="#f7c873"/>
  <ellipse cx="12" cy="-12" rx="4" ry="7" fill="#f7c873"/>`)

const fence = (p: Point) => at(p, `
  <path d="M-30-4h60M-30 6h60" fill="none"/>
  <path d="M-26 12v-22l4-4l4 4v22ZM-4 12v-22l4-4l4 4v22ZM18 12v-22l4-4l4 4v22Z" fill="#fff3dc"/>`)

const berry = (p: Point, scale = 1) => at(p, `
  <path d="M0 14C-14 6-14-8-6-8q3 0 6 3q3-3 6-3c8 0 8 14-6 22Z" fill="#e87d5a"/>
  <path d="M-8-9q8-8 16 0q-8 5-16 0Z" fill="#8fcf7e"/>
  <path d="M-4 0h.1M4 0h.1M0 6h.1" fill="none" stroke="#fff3dc"/>`, scale)

const cocoaPod = (p: Point) => at(p, `
  <path d="M0-18C14-10 14 10 0 18C-14 10-14-10 0-18Z" fill="#a8704a"/>
  <path d="M0-14v28M-6-8q-4 8 0 16M6-8q4 8 0 16" fill="none" stroke-width="2"/>
  <path d="M0-18q8-10 16-4q-8 8-16 4Z" fill="#8fcf7e"/>`)

export const FARM_GROUND = ground('#d6e9a0', SHAPES.farm, `
  <path d="M180 190C160 240 205 280 180 330C165 365 205 395 240 436M112 290C150 320 220 320 252 290" fill="none" stroke="#f7dca0" stroke-width="14"/>
  ${wheat([256, 414])}${wheat([290, 398])}${wheat([222, 424])}
  ${fence([262, 354])}${fence([234, 386])}
  ${tree([66, 190], 0, 0.9)}${tree([296, 178], 1)}${tree([82, 118], 2, 0.8)}${tree([300, 330], 3, 0.8)}
  ${flower([124, 180], '#fff', 1)}${flower([254, 128], '#e87d5a', 2)}${flower([160, 420], '#f7c873', 3)}${flower([302, 390], '#fff', 4)}`)

export const BERRY_GROUND = ground('#c4e8b4', SHAPES.berry, `
  <path d="M118 230C150 270 214 250 230 300C244 350 180 370 188 400C196 424 220 428 240 440" fill="none" stroke="#fbe3e0" stroke-width="15"/>
  <ellipse cx="100" cy="372" rx="38" ry="24" fill="#cfeaf2"/>
  <path d="M82 368q7-6 14 0M104 380q7-6 14 0" fill="none" stroke="#fff"/>
  ${bush([210, 108])}${bush([252, 140])}${bush([170, 90])}${bush([80, 296])}${bush([160, 356])}
  ${berry([110, 100], 1.2)}${berry([290, 204])}${berry([62, 232], 0.9)}${berry([298, 372], 1.1)}
  ${tree([80, 158], 0)}${tree([296, 150], 1, 0.85)}${tree([62, 330], 2, 0.7)}
  ${flower([182, 190], '#fff', 1)}${flower([140, 420], '#e87d5a', 2)}${flower([264, 410], '#fff', 3)}${flower([46, 280], '#f7c873', 4)}`)

export const COCOA_GROUND = ground('#e3d3a8', SHAPES.cocoa, `
  <path d="M180 200C130 250 230 290 180 340C150 370 200 400 240 440M110 300C150 270 220 340 262 318" fill="none" stroke="#f7dca0" stroke-width="14"/>
  <path d="M66 362q42-22 74 4q10 30-30 34q-46 2-44-38Z" fill="#a8704a"/>
  <path d="M84 372q8-7 16 0M104 384q8-7 16 0" fill="none" stroke="#f7c873"/>
  ${bush([210, 106])}${bush([96, 112])}${bush([286, 372])}
  ${tree([66, 188], 0)}${tree([296, 168], 1, 0.9)}${tree([160, 100], 2, 0.8)}${tree([62, 320], 3, 0.8)}
  ${cocoaPod([260, 130])}${cocoaPod([100, 236])}${cocoaPod([300, 232])}${cocoaPod([158, 420])}
  ${flower([214, 190], '#fff', 1)}${flower([284, 406], '#f7c873', 2)}${flower([52, 270], '#e87d5a', 3)}`)

const apple = (p: Point, scale = 1) => at(p, `
  <path d="M0 14C-14 8-14-8-6-8q3 0 6 3q3-3 6-3c8 0 8 16-6 22Z" fill="#e87d5a"/>
  <path d="M0-5q1-6 5-8" fill="none"/><path d="M2-8q6-4 9 0q-5 3-9 0Z" fill="#8fcf7e"/>`, scale)

const lemon = (p: Point, scale = 1) => at(p, `
  <path d="M-14 0q0-6 6-6q3-9 8-9t8 9q6 0 6 6t-6 6q-3 9-8 9t-8-9q-6 0-6-6Z" fill="#ffe56a"/>`, scale)

export const ORCHARD_GROUND = ground('#f4e8b0', SHAPES.orchard, `
  <path d="M180 140C170 200 196 240 180 290C172 330 190 380 180 430" fill="none" stroke="#f7dca0" stroke-width="14"/>
  ${tree([100, 118], 0, 0.8)}${tree([262, 118], 1, 0.8)}${tree([84, 250], 2, 0.8)}${tree([280, 252], 3, 0.8)}${tree([150, 380], 0, 0.7)}
  ${apple([70, 200])}${apple([114, 212], 0.9)}${lemon([250, 206])}${lemon([292, 190], 0.9)}${apple([210, 380], 0.9)}
  ${bush([140, 330])}${bush([226, 310])}
  ${flower([122, 280], '#f9b4a0', 1)}${flower([238, 280], '#fff', 2)}${flower([180, 120], '#e87d5a', 3)}${flower([200, 410], '#f7c873', 4)}`)

const puff = (p: Point, s = 1) => at(p, '<path d="M-24 8c-12 0-12-16 1-16c1-13 20-15 24-4c9-9 24-2 20 8c11 1 10 12-1 12Z" fill="#e3effa" stroke-width="2.5"/>', s)
const star = (p: Point, s = 1) => at(p, '<path d="M0-9l3 6l6.500 1l-5 4.500l1.500 6.500L0 5l-6 3.500L-4.500 2L-9.500-2l6.500-1Z" fill="#ffe56a" stroke-width="2.500"/>', s)

export const CLOUD_GROUND = ground('#ffffff', SHAPES.cloud, `
  <path d="M60 170a120 120 0 0 1 240 0" fill="none" stroke="#f6a5c0" stroke-width="7"/>
  <path d="M72 170a108 108 0 0 1 216 0" fill="none" stroke="#f7c873" stroke-width="7"/>
  <path d="M84 170a96 96 0 0 1 192 0" fill="none" stroke="#bfe3a8" stroke-width="7"/>
  ${puff([86, 330])}${puff([278, 340], 0.8)}${puff([60, 250], 0.7)}${puff([306, 238], 0.7)}${puff([180, 410], 0.9)}
  ${star([56, 120])}${star([300, 118], 0.8)}${star([180, 330], 0.7)}${star([118, 400], 0.8)}
  ${flower([74, 296], '#f6a5c0', 1)}${flower([290, 300], '#f7c873', 2)}${flower([150, 440], '#fff', 3)}`, '#e9f2fb')

export const CLOUDHILL_ART = building(`
  <path d="M10 92a16 16 0 0 1 4-30q2-24 28-22q14-18 36-4q26 2 26 28a16 16 0 0 1 4 28Z" fill="#fff"/>
  <path d="M50 92V74a10 10 0 0 1 20 0v18Z" fill="#cfeaf2"/>
  <path d="M60 42V14" fill="none" stroke-width="4"/><path d="M60 14h20l-5 7 5 7H60Z" fill="#f6a5c0"/>
  <g stroke="none" fill="#5a3418"><circle cx="34" cy="64" r="3"/><circle cx="86" cy="64" r="3"/></g>`)

export const SUGAR_ART = building(`
  <rect x="16" y="42" width="88" height="52" rx="10" fill="#fdf6ff"/>
  <path d="M8 46L60 8l52 38Z" fill="#f6a5c0"/>
  <path d="M44 94V74a16 16 0 0 1 32 0v20Z" fill="#cfeaf2"/>
  <g fill="#fff" stroke="none"><circle cx="30" cy="40" r="3"/><circle cx="60" cy="30" r="3"/><circle cx="88" cy="40" r="3"/><circle cx="44" cy="22" r="2.500"/><circle cx="76" cy="22" r="2.500"/></g>
  <path d="M24 58h14M82 58h14" fill="none" stroke-width="3"/>`)

export const DRUM_ART = building(`
  <path d="M30 6l22 22M90 6L68 28" fill="none" stroke-width="5"/>
  <ellipse cx="60" cy="44" rx="44" ry="15" fill="#fff3dc"/>
  <path d="M16 44v32q0 16 44 16t44-16V44q0 15-44 15T16 44Z" fill="#f6a5c0"/>
  <path d="M16 64l11 13l11-13l11 13l11-13l11 13l11-13l11 13l11-13" fill="none" stroke-width="3"/>`)

export const APPLE_ART = building(`
  <path d="M56 94l4-34h8l4 34Z" fill="#a8704a"/>
  <path d="M14 56C-2 50 2 26 22 28C22 6 58 2 66 18C86 8 108 32 90 46C82 62 30 66 14 56Z" fill="#8fcf7e"/>
  <g fill="#e87d5a"><circle cx="30" cy="40" r="8"/><circle cx="62" cy="26" r="8"/><circle cx="84" cy="44" r="8"/></g>
  <rect x="24" y="84" width="72" height="10" rx="5" fill="#d9a066"/>`)

export const LEMON_ART = building(`
  <rect x="20" y="52" width="80" height="42" rx="6" fill="#fff3dc"/>
  <path d="M10 56l10-34h80l10 34q-10 10-20 0q-10 10-20 0q-10 10-20 0q-10 10-20 0q-10 10-20 0Z" fill="#ffe56a"/>
  <path d="M10 56l10-34M36 56l4-34M60 56V22M84 56l-4-34" fill="none" stroke-width="2"/>
  <ellipse cx="38" cy="82" rx="12" ry="9" fill="#ffe56a"/><ellipse cx="66" cy="82" rx="12" ry="9" fill="#ffe56a"/><ellipse cx="82" cy="84" rx="9" ry="7" fill="#ffe56a"/>`)

export const PEACH_ART = building(`
  <path d="M60 14c-14-10-40 4-38 30c2 20 20 36 38 36s36-16 38-36c2-26-24-40-38-30Z" fill="#f9b4a0"/>
  <path d="M60 14q-8 30 0 66" fill="none" stroke-width="2" opacity=".5"/>
  <path d="M62 14q8-14 22-8q-6 14-22 8Z" fill="#8fcf7e"/>
  <path d="M48 94V74a12 12 0 0 1 24 0v20Z" fill="#7a4a2b"/>
  <g stroke="none"><circle cx="40" cy="48" r="3" fill="#5a3418"/><circle cx="80" cy="48" r="3" fill="#5a3418"/></g>`)

export const CHOCO_ART = building(`
  <path d="M12 94q2-60 30-76h36q28 16 30 76Z" fill="#d9a066"/>
  <path d="M44 18h32q-4 30 4 48q6 14 14 18q-34 14-68 0q10-6 14-20q8-22 4-46Z" fill="#7a4a2b"/>
  <path d="M55 32q-3 20-8 34M66 40q0 18 8 32" fill="none" stroke="#f7c873"/>
  <ellipse cx="60" cy="88" rx="44" ry="9" fill="#a8704a"/>
  <circle cx="28" cy="74" r="6" fill="#7a4a2b"/><circle cx="96" cy="72" r="5" fill="#7a4a2b"/>`)

export const PIPING_ART = building(`
  <rect x="22" y="50" width="76" height="44" rx="8" fill="#fff3dc"/>
  <path d="M14 54q2-20 22-20q2-18 24-18t24 18q20 0 22 20q-11 12-23 0q-11 12-23 0q-12 12-23 0q-12 12-23 0Z" fill="#f6a5c0"/>
  <path d="M60 18c-14-6-12-17-5-17q3 0 5 3q2-3 5-3c7 0 9 11-5 17Z" fill="#e87d5a"/>
  <path d="M48 94V76a12 12 0 0 1 24 0v18Z" fill="#7a4a2b"/>
  <circle cx="35" cy="76" r="7" fill="#f7c873"/><circle cx="85" cy="76" r="7" fill="#f7c873"/>`)

export const MILL_ART = building(`
  <path d="M34 94l10-58h32l10 58Z" fill="#fff3dc"/>
  <path d="M40 38q20-30 40 0Z" fill="#e87d5a"/>
  <path d="M52 94V80a8 8 0 0 1 16 0v14Z" fill="#7a4a2b"/>
  <g transform="translate(60 38)"><g class="mill-blades">
    <path d="M0 0L-30-22l7-9L0 0L22-30l9 7L0 0l30 22l-7 9L0 0L-22 30l-9-7Z" fill="#f7c873"/>
  </g><circle r="6" fill="#e87d5a"/></g>`)

export const COOP_ART = building(`
  <rect x="20" y="44" width="64" height="50" rx="6" fill="#f7c873"/>
  <path d="M12 48L52 14l40 34Z" fill="#e87d5a"/>
  <path d="M38 94V74a14 14 0 0 1 28 0v20Z" fill="#7a4a2b"/>
  <ellipse cx="94" cy="78" rx="18" ry="15" fill="#fff"/>
  <path d="M90 63q2-9 7-3q6-5 6 5Z" fill="#e87d5a"/>
  <path d="M110 74l8 4l-8 4Z" fill="#f0a95b"/>
  <path d="M102 73h.1M82 78q8 9 16 0" fill="none"/>`)

export const BARN_ART = building(`
  <path d="M20 94V46l16-22l24-12l24 12l16 22v48Z" fill="#e87d5a"/>
  <rect x="40" y="56" width="40" height="38" rx="4" fill="#fff3dc"/>
  <path d="M40 56l40 38M80 56L40 94" fill="none"/>
  <circle cx="60" cy="35" r="9" fill="#f7c873"/>`)

export const FIELD_ART = building(`
  <path d="M8 94q4-34 52-34t52 34Z" fill="#d9a066"/>
  <path d="M22 80q-12-20 8-18q2-16 14-4q16-8 14 12M64 70q-2-22 16-12q14-12 14 6q20-2 8 18" fill="#8fcf7e"/>
  <path d="M40 90c-18-8-16-28-6-28q3 0 6 3q3-3 6-3c10 0 12 20-6 28ZM82 90c-18-8-16-28-6-28q3 0 6 3q3-3 6-3c10 0 12 20-6 28Z" fill="#e87d5a"/>
  <path d="M60 52c-22-10-20-34-8-34q4 0 8 4q4-4 8-4c12 0 14 24-8 34Z" fill="#e87d5a"/>
  <path d="M50 17q10-10 20 0q-10 7-20 0Z" fill="#8fcf7e"/>`)

export const MILK_ART = building(`
  <rect x="18" y="48" width="84" height="46" rx="8" fill="#fff3dc"/>
  <path d="M10 52l12-30h76l12 30q-11 10-22 0q-11 10-22 0q-12 10-23 0q-11 10-21 0q-6 8-12 0Z" fill="#9fd0e4"/>
  <path d="M46 94V76l6-8v-8h16v8l6 8v18Z" fill="#fff"/>
  <rect x="50" y="54" width="20" height="8" rx="3" fill="#e87d5a"/>
  <path d="M53 80h.1M67 80h.1M55 85q5 5 10 0" fill="none"/>
  <circle cx="31" cy="76" r="8" fill="#f7c873"/><circle cx="89" cy="76" r="8" fill="#f7c873"/>`)

export const HIVE_ART = building(`
  <path d="M60 12c26 0 38 24 38 48q0 34-38 34T22 60c0-24 12-48 38-48Z" fill="#f7c873"/>
  <path d="M33 28h54M24 46h72M23 66h74" fill="none"/>
  <path d="M49 94V80a11 11 0 0 1 22 0v14Z" fill="#7a4a2b"/>
  <ellipse cx="102" cy="28" rx="13" ry="10" fill="#ffdd55"/>
  <path d="M99 19v18M107 20v16" fill="none"/>
  <ellipse cx="98" cy="13" rx="6" ry="8" fill="#fff"/>
  <g fill="#f6a5c0"><circle cx="15" cy="80" r="9"/><circle cx="107" cy="82" r="8"/></g>
  <g fill="#fff3dc"><circle cx="15" cy="80" r="3"/><circle cx="107" cy="82" r="3"/></g>`)

export const COCOA_ART = building(`
  <path d="M50 94l4-44h12l4 44Z" fill="#a8704a"/>
  <path d="M26 58C4 56 6 28 28 28C28 4 66 0 76 18c24-6 42 22 22 36c-14 12-58 12-72 4Z" fill="#8fcf7e"/>
  <rect x="42" y="32" width="36" height="26" rx="5" fill="#f7c873"/>
  <path d="M36 36l24-18l24 18Z" fill="#f0a95b"/>
  <circle cx="60" cy="46" r="6" fill="#fff3dc"/>
  <ellipse cx="22" cy="60" rx="7" ry="11" fill="#7a4a2b"/><ellipse cx="98" cy="58" rx="7" ry="11" fill="#7a4a2b"/>`)

const thumb = (grass: string, body: string) => `<svg class="icon" viewBox="0 0 64 64" aria-hidden="true"><g ${LINE}>
  <rect x="3" y="3" width="58" height="58" rx="16" fill="#cfeaf2"/>
  <path d="M10 40q4-22 24-20q20 0 21 20q-3 16-23 15q-20 1-22-15Z" fill="${grass}"/>
  ${body}</g></svg>`

export const ISLAND_ICONS: Readonly<Record<IslandId, string>> = {
  home: thumb('#bfe3a8', '<path d="M18 45l10-24h8l10 24Z" fill="#a8704a"/><path d="M28 21h8l3 8q-3 4-5 0q-2 7-5 0q-2 4-4 0Z" fill="#e87d5a"/>'),
  cocoa: thumb('#e3d3a8', '<path d="M32 18C46 26 46 44 32 52C18 44 18 26 32 18Z" fill="#a8704a"/><path d="M32 23v24" fill="none"/><path d="M32 18q8-10 16-4q-8 8-16 4Z" fill="#8fcf7e"/>'),
  farm: thumb('#d6e9a0', '<path d="M20 46V30l12-12l12 12v16Z" fill="#e87d5a"/><path d="M27 46V35h10v11Z" fill="#fff3dc"/>'),
  orchard: thumb('#f4e8b0', '<path d="M32 50C14 38 16 22 25 22q4 0 7 4q3-4 7-4c9 0 11 16-7 28Z" fill="#f9b4a0"/><path d="M32 26q3-9 11-8q-3 8-11 8Z" fill="#8fcf7e"/>'),
  cloud: thumb('#e9f2fb', '<path d="M16 46a8 8 0 0 1 0-16q2-10 14-8q10-5 16 4a7 7 0 0 1 0 14Z" fill="#fff"/><path d="M24 22l2 4l4 1l-3 3l1 4l-4-2l-4 2l1-4l-3-3l4-1Z" fill="#ffe56a" stroke-width="2"/>'),
  berry: thumb('#c4e8b4', '<path d="M32 50C16 42 17 25 26 25q3 0 6 3q3-3 6-3c9 0 10 17-6 25Z" fill="#e87d5a"/><path d="M24 23q8-9 16 0q-8 6-16 0Z" fill="#8fcf7e"/>'),
}

export const CHERRY_ART = building(`
  <path d="M60 10Q44 30 34 60M60 10Q74 30 86 56" fill="none" stroke-width="4"/>
  <path d="M60 10q12-8 26-2q-8 12-26 2Z" fill="#8fcf7e"/>
  <circle cx="32" cy="66" r="22" fill="#e8506a"/><circle cx="88" cy="62" r="22" fill="#e8506a"/>
  <g fill="#5a3418" stroke="none"><circle cx="24" cy="62" r="3"/><circle cx="40" cy="62" r="3"/><circle cx="80" cy="58" r="3"/><circle cx="96" cy="58" r="3"/></g>
  <g fill="#fff3dc" stroke="none" opacity=".7"><circle cx="19" cy="70" r="4"/><circle cx="45" cy="70" r="4"/><circle cx="75" cy="66" r="4"/><circle cx="101" cy="66" r="4"/></g>`)

export const GRAPE_ART = building(`
  <path d="M12 90V36M108 90V36M6 36h108" fill="none" stroke-width="5"/>
  <path d="M10 36q20-14 50-4q30-10 50 4" fill="none" stroke="#6fae52" stroke-width="6"/>
  <g fill="#8a5fd1"><circle cx="30" cy="52" r="10"/><circle cx="46" cy="52" r="10"/><circle cx="38" cy="66" r="10"/><circle cx="38" cy="80" r="9"/>
  <circle cx="74" cy="52" r="10"/><circle cx="90" cy="52" r="10"/><circle cx="82" cy="66" r="10"/><circle cx="82" cy="80" r="9"/></g>
  <g fill="#c9b0f0" stroke="none"><circle cx="26" cy="48" r="3"/><circle cx="70" cy="48" r="3"/><circle cx="34" cy="62" r="3"/><circle cx="78" cy="62" r="3"/></g>`)

export const JAM_ART = building(`
  <path d="M20 42h80v44q0 8-8 8H28q-8 0-8-8Z" fill="#fff3dc"/>
  <rect x="14" y="26" width="92" height="18" rx="8" fill="#e87d5a"/>
  <path d="M26 56h68v30H26Z" fill="#6b5bd2"/>
  <g fill="#9a8cf0" stroke="none"><circle cx="42" cy="66" r="5"/><circle cx="72" cy="74" r="6"/></g>
  <g fill="#fff3dc" stroke="none"><circle cx="50" cy="72" r="3"/><circle cx="70" cy="72" r="3"/></g>
  <path d="M54 80q6 5 12 0" fill="none" stroke="#fff3dc" stroke-width="3"/>`)

export const CASTLE_ART = building(`
  <path d="M14 94V40h18V28h12v12h32V28h12v12h18v54Z" fill="#d9a066"/>
  <path d="M14 40h92M14 62h92M44 40v22M76 62v32" fill="none" stroke-width="2.5"/>
  <path d="M48 94V74a12 12 0 0 1 24 0v20Z" fill="#7a4a2b"/>
  <g fill="#7a4a2b"><rect x="22" y="48" width="14" height="8" rx="3"/><rect x="84" y="48" width="14" height="8" rx="3"/></g>
  <path d="M60 10v18" fill="none" stroke-width="4"/><path d="M60 8h18l-4 7 4 7H60Z" fill="#e87d5a"/>`)
