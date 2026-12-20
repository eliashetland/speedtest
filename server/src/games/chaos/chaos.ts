// Chaos: every player's color is on the board once. Tap your own as often as you can.
import type { Duration, Tap } from '../../../../shared/events.ts'
import { io } from '../../io.ts'
import { active, broadcast } from '../../rooms.ts'
import { finish, place } from '../board.ts'
import type { Game } from '../types.ts'
import { highlight, newChaosState } from './highlights.ts'

const DURATIONS: Duration[] = [15, 30, 60] // seconds

export const chaos: Game = {
  check({ duration }) {
    return DURATIONS.includes(duration) ? null : 'Unknown game length'
  },

  start(room, { duration }) {
    room.chaos = newChaosState()
    room.endsAt = Date.now() + duration * 1000
    room.timer = setTimeout(() => {
      finish(room)
      broadcast(room)
    }, duration * 1000)
    for (const player of active(room)) place(room, player.color!)
    broadcast(room)
  },

  // The color moves to another slot
  tapped(room, { player, slot, color, owner }) {
    const moment = highlight(room, owner)
    if (moment && !room.players.get(room.hostId)?.playing) io.to(room.hostId).emit('game:highlight', moment)

    player.slots[slot] = null
    const target = place(room, color, { player, slot })
    // Send only what changed, to keep the lag down
    const changes: Tap['changes'] = [{ playerId: player.id, slot, color: null }]
    if (target) changes.push({ playerId: target.player.id, slot: target.slot, color })
    io.to(room.code).emit('game:tap', { scorerId: owner.id, score: owner.score, fastest: owner.fastest!, changes })
  },

  // Their color leaves the board, and the colors on their screen move elsewhere
  playerLeft(room, leaver) {
    for (const player of room.players.values()) {
      for (const slot of [0, 1] as const) {
        if (player.slots[slot] === leaver.color) player.slots[slot] = null
      }
    }
    for (const color of leaver.slots) {
      if (color && color !== leaver.color) place(room, color)
    }
  },
}
