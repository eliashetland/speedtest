// Chaos: every player's color is on the board once. Tap your own as often as you can.
import type { Duration, Tap } from '../../../../shared/events.ts'
import { io } from '../../io.ts'
import { active, broadcast, teamsOn, type Room } from '../../rooms.ts'
import { finish, place } from '../board.ts'
import type { Game } from '../types.ts'
import { highlight, newChaosState } from './highlights.ts'
import { clickables } from './teams.ts'

const DURATIONS: Duration[] = [15, 30, 60] // seconds

// The colors in play: one per player, or one per team
const colorsInPlay = (room: Room) => new Set(active(room).map((p) => p.color!))

// Takes away and adds colors until each one in play is on the board `perColor` times
function fillBoard(room: Room) {
  const wanted = new Map([...colorsInPlay(room)].map((color) => [color, room.perColor]))
  for (const player of room.players.values()) {
    for (const slot of [0, 1] as const) {
      const color = player.slots[slot]
      if (!color) continue
      const left = wanted.get(color) ?? 0
      if (left > 0) wanted.set(color, left - 1)
      else player.slots[slot] = null
    }
  }
  for (const [color, missing] of wanted) {
    for (let i = 0; i < missing; i++) place(room, color)
  }
}

export const chaos: Game = {
  check({ duration, perTeam }, room) {
    if (!DURATIONS.includes(duration)) return 'Unknown game length'
    const teams = teamsOn(room) ? clickables(room) : null
    if (!teams) return null
    if (perTeam == null) return teams.mustChoose ? 'Choose how many colors each team gets' : null
    return Number.isInteger(perTeam) && perTeam >= 1 && perTeam <= teams.max ? null : 'Unknown number of colors'
  },

  start(room, { duration, perTeam }) {
    const teams = teamsOn(room) ? clickables(room) : null
    room.perColor = teams ? (perTeam ?? teams.suggested) : 1
    room.chaos = newChaosState()
    room.endsAt = Date.now() + duration * 1000
    room.timer = setTimeout(() => {
      finish(room)
      broadcast(room)
    }, duration * 1000)
    fillBoard(room)
    broadcast(room)
  },

  // The color moves to another slot
  tapped(room, { player, slot, color, owner }) {
    const moment = highlight(room, owner)
    // Highlights are about single players, so teams have none
    if (moment && !teamsOn(room) && !room.players.get(room.hostId)?.playing) io.to(room.hostId).emit('game:highlight', moment)

    player.slots[slot] = null
    const target = place(room, color, { player, slot })
    // Send only what changed, to keep the lag down
    const changes: Tap['changes'] = [{ playerId: player.id, slot, color: null }]
    if (target) changes.push({ playerId: target.player.id, slot: target.slot, color })
    io.to(room.code).emit('game:tap', { scorerId: owner.id, score: owner.score, fastest: owner.fastest!, changes })
  },

  // The team keeps the points. A color with nobody left to tap it leaves the board
  playerLeft(room, leaver) {
    const teammate = active(room).find((p) => p.color === leaver.color)
    if (teammate) teammate.score += leaver.score
    if (colorsInPlay(room).size < 2) return finish(room)
    // There are fewer screens now, so there may not be room for as many
    room.perColor = Math.min(room.perColor, Math.floor((active(room).length * 2 - 1) / colorsInPlay(room).size))
    fillBoard(room)
  },
}
