// What happens between pressing start and the game: the rules, where to put the phones,
// and a countdown
import type { IntroStage, StartOptions } from '../../../shared/events.ts'
import { INTRO_MS } from '../config.ts'
import { active, broadcast, isReady, type Room } from '../rooms.ts'
import { clearBoard } from './board.ts'
import { games } from './index.ts'

const STAGES: IntroStage[] = ['rules', 'place', 'countdown']

// Whether everyone keeps hold of their own phone, so there is nothing to place
const handheld = (room: Room) => room.gameType === 'reflex' || (room.gameType === 'bomb' && room.bombPhones === 'own')

function begin(room: Room, options: StartOptions) {
  room.intro = null
  // Someone may have left while the rules were up
  if (!isReady(room) || games[room.gameType].check(options, room)) {
    room.phase = 'lobby'
    return broadcast(room)
  }
  room.phase = 'playing'
  for (const player of active(room)) {
    player.score = 0
    player.fastest = null
    player.tally = { hits: 0, misses: 0, mines: 0 }
  }
  games[room.gameType].start(room, options)
}

/** Goes through the stages from `from` on, and then starts the game */
export function startIntro(room: Room, options: StartOptions, from: IntroStage = 'rules') {
  show(room, options, STAGES.indexOf(from))
}

function show(room: Room, options: StartOptions, step: number) {
  const stage = STAGES[step]
  if (!stage) return begin(room, options)
  if (stage === 'place' && handheld(room)) return show(room, options, step + 1)
  clearTimeout(room.timer)
  clearBoard(room)
  room.phase = 'intro'
  room.intro = stage
  room.endsAt = Date.now() + INTRO_MS[stage]
  broadcast(room)
  room.timer = setTimeout(() => show(room, options, step + 1), INTRO_MS[stage])
}
