// The "board" is every player's two screen slots. Shared by all games.
import type { ColorId, Player, SlotIndex } from '../../../shared/events.ts'
import { active, type Room } from '../rooms.ts'
import { newDuelState } from './duel/duel.ts'

export interface Position {
  player: Player
  slot: SlotIndex
}

// Puts a color in a random empty slot on anyone's screen
export function place(room: Room, color: ColorId, avoid?: Position): Position | undefined {
  const empty: Position[] = []
  for (const player of active(room)) {
    for (const slot of [0, 1] as const) {
      const isAvoided = avoid?.player === player && avoid.slot === slot
      if (player.slots[slot] === null && !isAvoided) empty.push({ player, slot })
    }
  }
  const target = empty[Math.floor(Math.random() * empty.length)]
  if (!target) return
  target.player.slots[target.slot] = color
  room.placedAt.set(color, Date.now())
  return target
}

export function clearBoard(room: Room) {
  for (const player of room.players.values()) player.slots = [null, null]
}

export function finish(room: Room) {
  clearTimeout(room.timer)
  room.phase = 'finished'
  room.duel = newDuelState()
  room.survival = null
  room.bomb = null
  room.reflex = null
  room.solo = null
  room.wanted = null
  clearBoard(room)
}
