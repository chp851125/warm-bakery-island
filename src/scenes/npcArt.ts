import type { NpcId } from '../data/npcs'

// 角色比照揉麵糰的麵糰：圓潤、有臉、腮紅、粗外框
const LINE = 'stroke="#5a3418" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'

const face = (y: number) => `
  <circle cx="30" cy="${y}" r="3" fill="#5a3418" stroke="none"/><circle cx="50" cy="${y}" r="3" fill="#5a3418" stroke="none"/>
  <circle cx="22" cy="${y + 8}" r="4.5" fill="#e87d5a" opacity=".55" stroke="none"/><circle cx="58" cy="${y + 8}" r="4.5" fill="#e87d5a" opacity=".55" stroke="none"/>`

const smile = (y: number) => `<path d="M35 ${y}q5 5 10 0" fill="none"/>`

const feet = (color: string) => `<ellipse cx="29" cy="81" rx="8" ry="5" fill="${color}"/><ellipse cx="51" cy="81" rx="8" ry="5" fill="${color}"/>`

const body = (color: string) => `<path d="M40 28c19 0 32 14 32 30 0 16-14 23-32 23S8 74 8 58c0-16 13-30 32-30Z" fill="${color}"/>`

const character = (parts: string) => `<svg viewBox="0 0 80 90" aria-hidden="true"><g ${LINE}>${parts}</g></svg>`

export const NPC_ART: Record<NpcId, string> = {
  tuan: character(`${feet('#f0a95b')}${body('#fbe3b0')}
    <path d="M26 32V22c-10-2-8-18 4-15c3-8 17-8 20 0c12-3 14 13 4 15v10q-14-5-28 0Z" fill="#fff"/>
    ${face(52)}${smile(60)}`),
  chirp: character(`${feet('#f0a95b')}${body('#ffe27a')}
    <path d="M40 29q-8-14 3-18q-1 9 7 9" fill="#ffe27a"/>
    <path d="M10 56q-9 6-2 15q8-1 11-7M70 56q9 6 2 15q-8-1-11-7" fill="#f7c873"/>
    ${face(50)}<path d="M33 58l7-5l7 5l-7 7Z" fill="#f0a95b"/>`),
  berry: character(`${feet('#fff3dc')}
    <path d="M27 38C12 26 14 2 24 4s14 20 13 30ZM53 38C68 26 66 2 56 4S42 24 43 34Z" fill="#fff3dc"/>
    <path d="M26 28q-6-10-2-17M54 28q6-10 2-17" fill="none" stroke="#e87d5a"/>
    ${body('#fff3dc')}${face(51)}${smile(60)}
    <path d="M40 76l-12-6v12ZM40 76l12-6v12Z" fill="#e87d5a"/>`),
  cocoa: character(`${feet('#7a4a2b')}
    <circle cx="19" cy="33" r="11" fill="#c8915f"/><circle cx="61" cy="33" r="11" fill="#c8915f"/>
    ${body('#c8915f')}
    <ellipse cx="40" cy="62" rx="13" ry="10" fill="#fff3dc"/>
    ${face(50)}<ellipse cx="40" cy="57" rx="4" ry="3" fill="#5a3418"/>${smile(64)}`),
  bee: character(`${feet('#5a3418')}
    <path d="M14 50q-12-14 2-20q10 4 8 16ZM66 50q12-14-2-20q-10 4-8 16Z" fill="#fff" opacity=".9"/>
    ${body('#ffe27a')}
    <path d="M12 52q28 8 56 0M11 64q29 8 58 0" fill="none" stroke-width="5"/>
    <path d="M32 30q-4-10-8-12M48 30q4-10 8-12" fill="none"/>
    ${face(46)}${smile(54)}`),
  cow: character(`${feet('#5a3418')}
    <path d="M20 36q-12-4-12 6q8 2 14-2ZM60 36q12-4 12 6q-8 2-14-2Z" fill="#fff"/>
    <path d="M24 32l-4-10M56 32l4-10" fill="none"/>
    ${body('#fff')}
    <path d="M18 48q8-6 14 2q-4 10-14 4ZM60 62q6-6 10 0q-2 8-10 6Z" fill="#5a3418" stroke="none"/>
    <ellipse cx="40" cy="64" rx="15" ry="10" fill="#f6b8b0"/>
    <circle cx="34" cy="64" r="2.5" fill="#5a3418" stroke="none"/><circle cx="46" cy="64" r="2.5" fill="#5a3418" stroke="none"/>
    ${face(48)}`),
  sheep: character(`${feet('#7a4a2b')}
    <circle cx="16" cy="48" r="13" fill="#fff"/><circle cx="64" cy="48" r="13" fill="#fff"/><circle cx="26" cy="34" r="13" fill="#fff"/><circle cx="54" cy="34" r="13" fill="#fff"/><circle cx="40" cy="30" r="13" fill="#fff"/>
    <ellipse cx="40" cy="58" rx="24" ry="22" fill="#fde7cf"/>
    ${face(52)}${smile(60)}`),
  ladybug: character(`${feet('#5a3418')}
    <path d="M30 32q-4-10-10-12M50 32q4-10 10-12" fill="none"/>
    ${body('#e87d5a')}
    <path d="M40 30v50" fill="none"/>
    <circle cx="24" cy="66" r="5" fill="#5a3418" stroke="none"/><circle cx="56" cy="66" r="5" fill="#5a3418" stroke="none"/>
    ${face(46)}${smile(54)}`),
  fox: character(`${feet('#fff3dc')}
    <path d="M16 36L12 8l22 16ZM64 36L68 8L46 24Z" fill="#f0a95b"/>
    ${body('#f0a95b')}
    <ellipse cx="40" cy="64" rx="17" ry="13" fill="#fff3dc"/>
    ${face(50)}<ellipse cx="40" cy="57" rx="4" ry="3" fill="#5a3418"/>${smile(64)}`),
  hedgehog: character(`${feet('#a8744a')}
    <path d="M8 56L2 40l10 4L8 28l12 8L18 20l12 10L36 18l8 12l8-12l4 12l10-10l-2 16l12-8l-8 16l8 6c0 16-14 23-32 23S8 74 8 56Z" fill="#7a4a2b"/>
    <path d="M40 38c14 0 22 10 22 22c0 12-10 19-22 19S18 72 18 60c0-12 8-22 22-22Z" fill="#f3d9b5"/>
    <circle cx="52" cy="30" r="6" fill="#e87d5a"/>
    ${face(54)}<ellipse cx="40" cy="60" rx="4" ry="3" fill="#5a3418"/>${smile(66)}`),
  otter: character(`${feet('#7a4a2b')}
    <circle cx="20" cy="34" r="8" fill="#a8744a"/><circle cx="60" cy="34" r="8" fill="#a8744a"/>
    ${body('#a8744a')}
    <ellipse cx="40" cy="62" rx="16" ry="12" fill="#f3d9b5"/>
    ${face(50)}<ellipse cx="40" cy="57" rx="4" ry="3" fill="#5a3418"/>${smile(64)}
    <path d="M30 60l-8 2M30 64l-8 0M50 60l8 2M50 64l8 0" fill="none" stroke-width="2"/>`),
}
