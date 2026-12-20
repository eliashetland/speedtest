// Last Man Standing: everyone's color appears at once. The last one to be tapped is out.
import type { ColorId, Survival } from '../../../../shared/events.ts'
import { io } from '../../io.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { clearBoard, finish, place } from '../board.ts'
import type { Game } from '../types.ts'

const OUT_MS = 2000 // showing who is out
const READY_MS = 1500 // before the colors appear, plus a random wait so nobody can time it

const colorsOnBoard = (room: Room) => active(room).flatMap((p) => p.slots).filter((c): c is ColorId => c !== null)

function startRound(room: Room) {
  clearTimeout(room.timer)
  const survival = room.survival!
  survival.round++
  survival.stage = 'ready'
  survival.outId = null
  clearBoard(room)
  broadcast(room)
  room.timer = setTimeout(() => {
    survival.stage = 'live'
    for (const id of survival.aliveIds) place(room, room.players.get(id)!.color!)
    broadcast(room)
  }, READY_MS + Math.random() * 1500)
}

function eliminate(room: Room, playerId: string) {
  const survival = room.survival!
  survival.aliveIds = survival.aliveIds.filter((id) => id !== playerId)
  survival.stage = 'out'
  survival.outId = playerId
  clearBoard(room)
  broadcast(room)
  room.timer = setTimeout(() => {
    if (survival.aliveIds.length > 1) return startRound(room)
    finish(room)
    broadcast(room)
  }, OUT_MS)
}

export const lastStanding: Game = {
  check: () => null,

  // A player's score is the number of rounds they survived, since they tap once in each
  start(room) {
    room.survival = { round: 0, aliveIds: active(room).map((p) => p.id), stage: 'ready', outId: null }
    startRound(room)
  },

  tapped(room, { player, slot, owner }) {
    player.slots[slot] = null
    const left = colorsOnBoard(room)
    if (left.length === 1) return eliminate(room, active(room).find((p) => p.color === left[0])!.id)
    const changes = [{ playerId: player.id, slot, color: null }]
    io.to(room.code).emit('game:tap', { scorerId: owner.id, score: owner.score, fastest: owner.fastest!, changes })
  },

  playerLeft(room, leaver) {
    const survival = room.survival!
    // Someone who was already out: move the colors on their screen elsewhere
    if (!survival.aliveIds.includes(leaver.id)) {
      for (const color of leaver.slots) if (color && color !== 'mine') place(room, color)
      return
    }
    survival.aliveIds = survival.aliveIds.filter((id) => id !== leaver.id)
    if (survival.aliveIds.length < 2) return finish(room)
    // Play the interrupted round again
    if (survival.stage !== 'out') {
      survival.round--
      startRound(room)
    }
  },
}
