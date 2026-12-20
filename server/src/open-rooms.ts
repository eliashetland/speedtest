// The list of rooms that anyone can join, sent live to phones on the join screen
import type { OpenRoom } from '../../shared/events.ts'
import { COLORS } from './config.ts'
import { io } from './io.ts'
import { active, rooms } from './rooms.ts'

export const WATCHERS = 'open-rooms' // can't clash with a room code, which is four characters

/** Only rooms whose host has chosen to show them, that haven't started and have space */
export function openRooms(): OpenRoom[] {
  return [...rooms.values()]
    .filter((room) => room.listed && room.phase === 'lobby' && active(room).length < COLORS.length)
    .map((room) => ({
      code: room.code,
      host: room.players.get(room.hostId)!.name,
      gameType: room.gameType,
      players: active(room).length,
    }))
}

let sent = '[]'

// Call after anything that can change the list
export function announceOpenRooms() {
  const list = openRooms()
  const next = JSON.stringify(list)
  if (next === sent) return
  sent = next
  io.to(WATCHERS).emit('rooms:open', list)
}
