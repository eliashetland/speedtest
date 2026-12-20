// Bomb: pass it on before the hidden fuse runs out. Whoever holds it then is out.
import type { Bomb, Player, SlotIndex } from '../../../../shared/events.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { finish } from '../board.ts'
import type { Game } from '../types.ts'

const OUT_MS = 2500 // showing who blew up
const READY_MS = 1500 // before the bomb appears, plus a random wait
const FUSE_MS = { min: 10_000, max: 30_000 }

export interface BombState {
  current: Bomb
  /** Who gets the bomb after whom, in "order" mode */
  order: string[]
}

const shuffle = (ids: string[]) =>
  ids
    .map((id) => ({ id, key: Math.random() }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.id)

// Which screen the holder's bomb shows up on
function phoneFor(room: Room, holderId: string) {
  if (room.bombPhones === 'own') return holderId
  const phones = active(room)
  return phones[Math.floor(Math.random() * phones.length)]!.id
}

function give(room: Room, playerId: string) {
  const bomb = room.bomb!.current
  bomb.holderId = playerId
  bomb.phoneId = phoneFor(room, playerId)
  bomb.slot = (Math.random() < 0.5 ? 0 : 1) as SlotIndex
  bomb.passes++
}

function startRound(room: Room) {
  clearTimeout(room.timer)
  const state = room.bomb!
  const bomb = state.current
  bomb.round++
  bomb.stage = 'ready'
  bomb.outId = null
  bomb.holderId = bomb.phoneId = null
  broadcast(room)
  room.timer = setTimeout(() => {
    bomb.stage = 'live'
    state.order = shuffle(bomb.aliveIds)
    give(room, state.order[0]!)
    broadcast(room)
    room.timer = setTimeout(() => explode(room), FUSE_MS.min + Math.random() * (FUSE_MS.max - FUSE_MS.min))
  }, READY_MS + Math.random() * 1500)
}

function explode(room: Room) {
  const bomb = room.bomb!.current
  const outId = bomb.holderId!
  bomb.aliveIds = bomb.aliveIds.filter((id) => id !== outId)
  // A player's score is the number of rounds they survived
  for (const id of bomb.aliveIds) room.players.get(id)!.score++
  bomb.stage = 'out'
  bomb.outId = outId
  bomb.holderId = bomb.phoneId = null
  broadcast(room)
  room.timer = setTimeout(() => {
    if (bomb.aliveIds.length > 1) return startRound(room)
    finish(room)
    broadcast(room)
  }, OUT_MS)
}

// Called when the screen with the bomb is tapped. `pass` says which handover they are answering,
// so a late or double tap does nothing.
export function passBomb(room: Room, player: Player, pass: number, targetId: unknown) {
  const state = room.bomb
  if (!state) return
  const bomb = state.current
  if (bomb.stage !== 'live' || bomb.phoneId !== player.id || bomb.passes !== pass) return
  const holderId = bomb.holderId!

  let next: string | undefined
  if (bomb.mode === 'order') next = state.order[(state.order.indexOf(holderId) + 1) % state.order.length]
  else next = bomb.aliveIds.find((id) => id === targetId && id !== holderId)
  if (!next) return

  give(room, next)
  broadcast(room)
}

export const bomb: Game = {
  check: () => null,

  start(room) {
    const aliveIds = active(room).map((p) => p.id)
    const current: Bomb = { mode: room.bombMode, round: 0, aliveIds, stage: 'ready', outId: null, holderId: null, phoneId: null, slot: 0, passes: 0 }
    room.bomb = { current, order: [] }
    startRound(room)
  },

  // Bomb has no colors to tap
  tapped() {},

  playerLeft(room, leaver) {
    const state = room.bomb!
    const bomb = state.current
    // The screen with the bomb is gone: show it on another, as a new handover
    const moveOn = () => {
      if (bomb.phoneId === leaver.id && bomb.holderId) give(room, bomb.holderId)
    }
    if (!bomb.aliveIds.includes(leaver.id)) return moveOn()
    const heldIt = bomb.holderId === leaver.id
    const nextInOrder = state.order[(state.order.indexOf(leaver.id) + 1) % state.order.length]
    bomb.aliveIds = bomb.aliveIds.filter((id) => id !== leaver.id)
    state.order = state.order.filter((id) => id !== leaver.id)
    if (bomb.aliveIds.length < 2) return finish(room)
    // Their bomb goes to the next player, and the fuse keeps burning
    if (heldIt) give(room, nextInOrder!)
    else moveOn()
  },
}
