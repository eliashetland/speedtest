// Bomb: pass it on before the hidden fuse runs out. Whoever holds it then loses a life, and
// is out when there are none left. In targeted mode, pressing the bomb button does the same.
import type { Bomb, Player } from '../../../../shared/events.ts'
import { BOMB_LIVES } from '../../config.ts'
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

function give(bomb: Bomb, playerId: string) {
  bomb.holderId = playerId
  bomb.passes++
}

function startRound(room: Room) {
  clearTimeout(room.timer)
  const state = room.bomb!
  const bomb = state.current
  bomb.round++
  bomb.stage = 'ready'
  bomb.outId = null
  bomb.holderId = null
  broadcast(room)
  room.timer = setTimeout(() => {
    bomb.stage = 'live'
    state.order = shuffle(bomb.aliveIds)
    give(bomb, state.order[0]!)
    broadcast(room)
    room.timer = setTimeout(() => explode(room), FUSE_MS.min + Math.random() * (FUSE_MS.max - FUSE_MS.min))
  }, READY_MS + Math.random() * 1500)
}

function explode(room: Room) {
  const bomb = room.bomb!.current
  const outId = bomb.holderId!
  bomb.lives[outId]!--
  if (!bomb.lives[outId]) {
    bomb.aliveIds = bomb.aliveIds.filter((id) => id !== outId)
    // The score only orders them, and is not shown: how many they have outlived
    for (const id of bomb.aliveIds) room.players.get(id)!.score++
  }
  bomb.stage = 'out'
  bomb.outId = outId
  bomb.holderId = null
  broadcast(room)
  room.timer = setTimeout(() => {
    if (bomb.aliveIds.length > 1) return startRound(room)
    finish(room)
    broadcast(room)
  }, OUT_MS)
}

// Called when the holder taps. `pass` says which handover they are answering,
// so a late or double tap does nothing.
export function passBomb(room: Room, player: Player, pass: number, targetId: unknown) {
  const state = room.bomb
  if (!state) return
  const bomb = state.current
  if (bomb.stage !== 'live' || bomb.holderId !== player.id || bomb.passes !== pass) return

  // In targeted mode no target is the bomb button, which sets it off in their hands
  if (bomb.mode === 'targeted' && targetId === null) {
    clearTimeout(room.timer)
    return explode(room)
  }

  let next: string | undefined
  const others = bomb.aliveIds.filter((id) => id !== player.id)
  if (bomb.mode === 'order') next = state.order[(state.order.indexOf(player.id) + 1) % state.order.length]
  else next = others.find((id) => id === targetId)
  if (!next) return

  give(bomb, next)
  broadcast(room)
}

export const bomb: Game = {
  check({ lives }) {
    return BOMB_LIVES.includes(lives) ? null : 'Unknown number of lives'
  },

  start(room, { lives }) {
    const aliveIds = active(room).map((p) => p.id)
    const current: Bomb = { mode: room.bombMode, maxLives: lives, lives: Object.fromEntries(aliveIds.map((id) => [id, lives])), round: 0, aliveIds, stage: 'ready', outId: null, holderId: null, passes: 0 }
    room.bomb = { current, order: [] }
    startRound(room)
  },

  // Bomb has no colors to tap
  tapped() {},

  playerLeft(room, leaver) {
    const state = room.bomb!
    const bomb = state.current
    if (!bomb.aliveIds.includes(leaver.id)) return
    const heldIt = bomb.holderId === leaver.id
    const nextInOrder = state.order[(state.order.indexOf(leaver.id) + 1) % state.order.length]
    bomb.aliveIds = bomb.aliveIds.filter((id) => id !== leaver.id)
    state.order = state.order.filter((id) => id !== leaver.id)
    if (bomb.aliveIds.length < 2) return finish(room)
    // Their bomb goes to the next player, and the fuse keeps burning
    if (heldIt) give(bomb, nextInOrder!)
  },
}
