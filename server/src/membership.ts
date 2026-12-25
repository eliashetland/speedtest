// Entering and leaving rooms
import type { Player } from '../../shared/events.ts'
import { MIN_PLAYERS } from './config.ts'
import { finish } from './games/board.ts'
import { newChaosState } from './games/chaos/highlights.ts'
import { newDuelState } from './games/duel/duel.ts'
import { games } from './games/index.ts'
import { checkPlaced } from './games/intro.ts'
import type { GameSocket } from './io.ts'
import { announceOpenRooms } from './open-rooms.ts'
import { active, broadcast, findRoom, rooms, type Room } from './rooms.ts'

function newCode() {
  // No I, O, 0 or 1, which are easy to mix up when read aloud
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code: string
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  } while (rooms.has(code))
  return code
}

export function createRoom(hostId: string) {
  const room: Room = {
    code: newCode(),
    hostId,
    players: new Map(),
    gameType: 'chaos', // until the host picks another in the lobby
    teams: false,
    teamColors: [null, null],
    perColor: 1,
    phase: 'lobby',
    intro: null,
    placed: new Set(),
    listed: false,
    bombMode: 'targeted',
    settings: null,
    endsAt: 0,
    placedAt: new Map(),
    chaos: newChaosState(),
    duel: newDuelState(),
    survival: null,
    bomb: null,
    reflex: null,
    solo: null,
    wanted: null,
  }
  rooms.set(room.code, room)
  return room
}

export function enter(socket: GameSocket, room: Room, name: string) {
  const player: Player = { id: socket.id, name, color: null, team: null, tally: { hits: 0, misses: 0, mines: 0 }, score: 0, tiebreak: 0, playing: true, fastest: null, slots: [null, null] }
  room.players.set(socket.id, player)
  socket.join(room.code)
  return player
}

export function leave(socket: GameSocket) {
  const found = findRoom(socket)
  if (!found) return
  const { room, player } = found
  room.players.delete(socket.id)
  socket.leave(room.code)

  const next = room.players.keys().next().value
  if (next === undefined) {
    clearTimeout(room.timer)
    rooms.delete(room.code)
    announceOpenRooms()
    return
  }
  // The longest-waiting player takes over as host
  if (room.hostId === socket.id) room.hostId = next
  // Too few left to play: stop before it starts
  if (room.phase === 'intro' && active(room).length < MIN_PLAYERS[room.gameType]) {
    clearTimeout(room.timer)
    room.intro = null
    room.phase = 'lobby'
  }
  if (room.phase === 'playing' && player.playing) {
    if (active(room).length < MIN_PLAYERS[room.gameType]) finish(room)
    else games[room.gameType].playerLeft(room, player)
  }
  broadcast(room)
  // They may have been the last one everyone was waiting for
  checkPlaced(room)
}
