// Reflex: the screens turn green after a random wait. The faster you tap, the more points.
import type { Player, Reflex, ReflexRounds } from '../../../../shared/events.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { finish } from '../board.ts'
import type { Game } from '../types.ts'

const ROUNDS: ReflexRounds[] = [3, 5, 10]
const WAIT_MS = { min: 2000, max: 6000 }
const ANSWER_MS = 3000 // how long there is to tap once green
const RESULT_MS = 4500 // long enough to see the points counted and places change

function startRound(room: Room) {
  clearTimeout(room.timer)
  const reflex = room.reflex!
  reflex.round++
  reflex.stage = 'wait'
  reflex.times = {}
  reflex.points = {}
  reflex.winnerId = null
  broadcast(room)
  room.timer = setTimeout(() => {
    reflex.stage = 'go'
    room.endsAt = Date.now() // when it turned green
    broadcast(room)
    room.timer = setTimeout(() => endRound(room), ANSWER_MS)
  }, WAIT_MS.min + Math.random() * (WAIT_MS.max - WAIT_MS.min))
}

function endRound(room: Room) {
  clearTimeout(room.timer)
  const reflex = room.reflex!
  const valid = Object.entries(reflex.times).filter((entry): entry is [string, number] => entry[1] !== null)
  const winnerId = valid.sort((a, b) => a[1] - b[1])[0]?.[0] ?? null
  // Points by place: first gets one per player, the next one less, and so on. The same
  // time is the same place
  const players = active(room).length
  for (const [id, time] of valid) {
    const points = players - valid.filter((other) => other[1] < time).length
    reflex.points[id] = points
    const player = room.players.get(id)
    if (player) player.score += points
  }
  reflex.winnerId = winnerId
  reflex.stage = 'result'
  broadcast(room)
  room.timer = setTimeout(() => {
    if (reflex.round < reflex.total) return startRound(room)
    finish(room)
    broadcast(room)
  }, RESULT_MS)
}

const everyoneAnswered = (room: Room) => active(room).every((p) => p.id in room.reflex!.times)

// `ms` is timed on the phone, so the network doesn't matter. Null means they
// tapped while their screen was still dark.
export function reflexTap(room: Room, player: Player, round: number, ms: unknown) {
  const reflex = room.reflex
  if (!reflex || reflex.round !== round || reflex.stage === 'result') return
  if (!player.playing || player.id in reflex.times) return

  // A time longer than the server saw pass is capped, not thrown away
  const valid = reflex.stage === 'go' && typeof ms === 'number' && ms >= 0
  const time = valid ? Math.round(Math.min(ms, Date.now() - room.endsAt)) : null
  reflex.times[player.id] = time
  if (time !== null) player.fastest = Math.min(player.fastest ?? time, time)
  if (everyoneAnswered(room)) endRound(room)
}

export const reflex: Game = {
  check({ rounds }) {
    return ROUNDS.includes(rounds) ? null : 'Unknown number of rounds'
  },

  start(room, { rounds }) {
    room.reflex = { round: 0, total: rounds, stage: 'wait', times: {}, points: {}, winnerId: null }
    startRound(room)
  },

  // Reflex has no colors to tap
  tapped() {},

  playerLeft(room, leaver) {
    const reflex = room.reflex!
    delete reflex.times[leaver.id]
    if (reflex.stage !== 'result' && everyoneAnswered(room)) endRound(room)
  },
}
