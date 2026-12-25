// Solo: one player at a time has the whole board, every phone, to tap their own color
import type { ColorId, Player, SlotIndex, Solo, Tap } from '../../../../shared/events.ts'
import { DURATIONS, MAX_MINES } from '../../config.ts'
import { io } from '../../io.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { clearBoard, finish, type Position } from '../board.ts'
import type { Game } from '../types.ts'

const READY_MS = 3000 // to see whose turn it is

export interface SoloState {
  current: Solo | null
  queue: string[] // player ids still to play
  seconds: number
  mines: number
  mineColored: boolean
}

const turnPlayer = (room: Room) => room.players.get(room.solo!.current!.playerId)!

// Puts the player's color on a random half of any phone, and the mines on others, as many as
// there is room for. Without mines the color never lands where it just was
function deal(room: Room, from?: Position): Tap['changes'] {
  const { mines } = room.solo!
  const color = turnPlayer(room).color!
  const all = active(room).flatMap((player) => ([0, 1] as const).map((slot) => ({ player, slot })))
  // Everything is emptied first, so phones see a fresh color even in the same place
  const changes: Tap['changes'] = []
  for (const { player, slot } of all) {
    if (player.slots[slot] === null && !(from?.player === player && from.slot === slot)) continue
    player.slots[slot] = null
    changes.push({ playerId: player.id, slot, color: null })
  }

  const fill = ({ player, slot }: Position, thing: ColorId | 'mine') => {
    player.slots[slot] = thing
    changes.push({ playerId: player.id, slot, color: thing })
  }
  const open = mines > 0 || !from ? all : all.filter((p) => p.player !== from.player || p.slot !== from.slot)
  const target = open[Math.floor(Math.random() * open.length)]!
  fill(target, color)
  room.placedAt.set(color, Date.now())

  const rest = all.filter((p) => p.player !== target.player || p.slot !== target.slot)
  for (let i = 0; i < mines && rest.length; i++) {
    fill(rest.splice(Math.floor(Math.random() * rest.length), 1)[0]!, 'mine')
  }
  return changes
}

// Sends only what changed, to keep the lag down
function send(room: Room, changes: Tap['changes']) {
  const { id, score, fastest, tally } = turnPlayer(room)
  io.to(room.code).emit('game:tap', { scorerId: id, score, fastest, tally, changes })
}

function nextTurn(room: Room) {
  clearTimeout(room.timer)
  const state = room.solo!
  const playerId = state.queue.shift()
  if (!playerId) {
    finish(room)
    return broadcast(room)
  }
  const number = (state.current?.number ?? 0) + 1
  const current: Solo = { number, total: number + state.queue.length, playerId, stage: 'ready', mineColor: state.mineColored ? room.players.get(playerId)!.color : null }
  state.current = current
  clearBoard(room)
  room.endsAt = Date.now() + READY_MS
  broadcast(room)
  room.timer = setTimeout(() => {
    current.stage = 'live'
    deal(room)
    room.endsAt = Date.now() + state.seconds * 1000
    room.timer = setTimeout(() => nextTurn(room), state.seconds * 1000)
    broadcast(room)
  }, READY_MS)
}

// Tapping the mine (−2) or an empty half (−1), on any phone. The points are lost by
// whoever's turn it is
export function penalize(room: Room, phone: Player, slot: SlotIndex) {
  if (room.solo?.current?.stage !== 'live' || !phone.playing) return
  const player = turnPlayer(room)
  const mine = phone.slots[slot] === 'mine'
  player.score = Math.max(0, player.score - (mine ? 2 : 1))
  if (mine) player.tally.mines++
  else player.tally.misses++
  phone.slots[slot] = null
  send(room, mine ? [{ playerId: phone.id, slot, color: null }] : [])
}

export const solo: Game = {
  check({ duration, mines }) {
    if (!DURATIONS.includes(duration)) return 'Unknown game length'
    return Number.isInteger(mines) && mines >= 0 && mines <= MAX_MINES ? null : 'Unknown number of bombs'
  },

  start(room, { duration, mines, mineColored }) {
    room.solo = { current: null, queue: active(room).map((p) => p.id), seconds: duration, mines, mineColored: mineColored === true }
    nextTurn(room)
  },

  tapped(room, { player, slot }) {
    turnPlayer(room).tally.hits++
    send(room, deal(room, { player, slot }))
  },

  // Their turn is skipped
  playerLeft(room, leaver) {
    const state = room.solo!
    state.queue = state.queue.filter((id) => id !== leaver.id)
    const current = state.current!
    if (current.playerId === leaver.id) return nextTurn(room)
    current.total = current.number + state.queue.length
    // The color left with that phone, so show it on another one
    const color = turnPlayer(room).color
    if (current.stage === 'live' && leaver.slots.includes(color)) deal(room)
  },
}
