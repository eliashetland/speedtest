// The rooms that currently exist, and helpers for reading and updating them
import type { ColorId, GameType, Phase, Player, Survival } from '../../shared/events.ts'
import { COLORS, MIN_PLAYERS } from './config.ts'
import type { ChaosState } from './games/chaos/highlights.ts'
import type { BombState } from './games/bomb/bomb.ts'
import type { DuelState } from './games/duel/duel.ts'
import { io, type GameSocket } from './io.ts'

export interface Room {
  code: string
  hostId: string
  players: Map<string, Player> // keyed by socket id
  gameType: GameType
  phase: Phase
  /** The one pending timer: end of a Chaos game, or the next step of a duel */
  timer?: NodeJS.Timeout
  endsAt: number
  /** When each color last appeared on a screen */
  placedAt: Map<ColorId, number>
  chaos: ChaosState
  duel: DuelState
  survival: Survival | null
  bomb: BombState | null
}

export const rooms = new Map<string, Room>()

// The players taking part, which leaves out a host who only manages
export function active(room: Room) {
  return [...room.players.values()].filter((p) => p.playing)
}

export function findRoom(socket: GameSocket) {
  for (const room of rooms.values()) {
    const player = room.players.get(socket.id)
    if (player) return { room, player }
  }
}

// Sends everyone in the room its full current state
export function broadcast(room: Room) {
  const players = [...room.players.values()]
  const inGame = active(room)
  const { code, hostId, gameType, phase } = room
  io.to(code).emit('lobby:update', {
    code,
    hostId,
    gameType,
    phase,
    duel: room.duel.current,
    survival: room.survival,
    bomb: room.bomb?.current ?? null,
    timeLeft: phase === 'playing' ? Math.max(0, room.endsAt - Date.now()) : 0,
    players,
    colors: COLORS,
    minPlayers: MIN_PLAYERS,
    ready: inGame.length >= MIN_PLAYERS && inGame.every((p) => p.color !== null),
  })
}
