import type { MiniGameId } from '../data/minigames'
import { applePick } from './applePick'
import { lemonSqueeze } from './lemonSqueeze'
import { peachPick } from './peachPick'
import { berryMemory } from './berryMemory'
import { cakeStack } from './cakeStack'
import { chocolateCatch } from './chocolateCatch'
import { cocoaCrack } from './cocoaCrack'
import { eggDrop } from './eggDrop'
import { eggSort } from './eggSort'
import { flourBag } from './flourBag'
import { honeyFlower } from './honeyFlower'
import { kneading } from './kneading'
import { milkMix } from './milkMix'
import { pipingMemory } from './pipingMemory'
import { butterChurn } from './butterChurn'
import { berryOdd } from './berryOdd'
import { eggCount } from './eggCount'
import { ovenBell } from './ovenBell'
import { riverDodge } from './riverDodge'
import { sifting } from './sifting'
import { mouseWhack } from './mouseWhack'
import { cupShuffle } from './cupShuffle'
import { milkRhythm } from './milkRhythm'
import { berryOrder } from './berryOrder'
import { bakeFlip } from './bakeFlip'
import { honeyMaze } from './honeyMaze'
import { lemonMath } from './lemonMath'
import { sliceFruit } from './sliceFruit'
import { jamStir } from './jamStir'
import { brickBreak } from './brickBreak'
import { applePour } from './applePour'
import { arrowDash, balloonPop, colorWord, cookieRun, drumLane } from './kitReact'
import { cakeSlot, cherryShadow, hayHanoi, jarMatch, sugarSlide } from './kitPuzzle'
import { grapeStomp, grapeWash } from './kitGrape'
import { cloudHop, icingTrace, peachSeesaw, sugarClaw } from './kitMotion'
import type { MiniGameModule } from './types'

// 已實作的小遊戲；未列入者在遊戲工坊顯示「即將開放」
export const MINIGAME_MODULES: Partial<Record<MiniGameId, MiniGameModule>> = {
  kneading,
  sifting,
  flourBag,
  chocolateCatch,
  cocoaCrack,
  eggDrop,
  eggSort,
  berryMemory,
  cakeStack,
  pipingMemory,
  milkMix,
  honeyFlower,
  ovenBell,
  riverDodge,
  eggCount,
  berryOdd,
  butterChurn,
  applePick,
  lemonSqueeze,
  peachPick,
  mouseWhack,
  cupShuffle,
  milkRhythm,
  berryOrder,
  bakeFlip,
  honeyMaze,
  lemonMath,
  applePour,
  sliceFruit,
  jamStir,
  brickBreak,
  colorWord,
  cookieRun,
  arrowDash,
  balloonPop,
  drumLane,
  cakeSlot,
  hayHanoi,
  jarMatch,
  sugarSlide,
  cherryShadow,
  icingTrace,
  peachSeesaw,
  cloudHop,
  sugarClaw,
  grapeWash,
  grapeStomp,
}
