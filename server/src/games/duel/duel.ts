// Duel: two players at a time. The first of their two colors to be tapped wins the point.
import type { Duel } from '../../../../shared/events.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { clearBoard, finish } from '../board.ts'
import type { Game } from '../types.ts'
import { schedule, type Pair } from './schedule.ts'

const MAX_DUELS = 30 // per player
const READY_MS = 2000 // names on screen before a duel, plus a random wait so nobody can time it
const WON_MS = 1500

export interface DuelState {
  current: Duel | null
  queue: Pair[] // still to be played
}

export const newDuelState = (): DuelState => ({ current: null, queue: [] })

// Both colors go to the same random phone, so neither tap has a faster connection
function deal(room: Room, pair: Pair) {
  const phones = active(room)
  const phone = phones[Math.floor(Math.random() * phones.length)]!
  const [a, b] = Math.random() < 0.5 ? pair : [pair[1], pair[0]]
  const colorA = room.players.get(a)!.color!
  const colorB = room.players.get(b)!.color!
  phone.slots = [colorA, colorB]
  room.placedAt.set(colorA, Date.now()).set(colorB, Date.now())
}

function nextDuel(room: Room) {
  clearTimeout(room.timer)
  const { queue } = room.duel
  const pair = queue.shift()
  if (!pair) {
    finish(room)
    return broadcast(room)
  }
  const number = (room.duel.current?.number ?? 0) + 1
  const current: Duel = { number, total: number + queue.length, playerIds: pair, stage: 'ready', winnerId: null, winnerMs: null }
  room.duel.current = current
  clearBoard(room)
  broadcast(room)
  room.timer = setTimeout(() => {
    current.stage = 'live'
    deal(room, pair)
    broadcast(room)
  }, READY_MS + Math.random() * 1500)
}

export const duel: Game = {
  check({ duels }, room) {
    const players = active(room).length
    if (!Number.isInteger(duels) || duels < 1 || duels > MAX_DUELS) return 'Unknown number of duels'
    if ((players * duels) % 2 !== 0) return 'With an odd number of players, each needs an even number of duels'
    return null
  },

  start(room, { duels }) {
    room.duel = { current: null, queue: schedule(active(room).map((p) => p.id), duels) }
    nextDuel(room)
  },

  tapped(room, { owner, ms }) {
    const current = room.duel.current!
    current.stage = 'won'
    current.winnerId = owner.id
    current.winnerMs = ms
    clearBoard(room)
    room.timer = setTimeout(() => nextDuel(room), WON_MS)
    broadcast(room)
  },

  // Their remaining duels are dropped
  playerLeft(room, leaver) {
    const state = room.duel
    state.queue = state.queue.filter((pair) => !pair.includes(leaver.id))
    const { current } = state
    if (!current) return
    if (current.playerIds.includes(leaver.id)) return nextDuel(room)
    current.total = current.number + state.queue.length
    // The colors left with that phone, so show them on another one
    if (current.stage === 'live' && leaver.slots.some(Boolean)) deal(room, current.playerIds)
  },
}
