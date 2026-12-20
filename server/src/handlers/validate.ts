// Types are not checked at runtime, so validate what clients send
import type { Result } from '../../../shared/events.ts'
import type { GameSocket } from '../io.ts'
import { findRoom } from '../rooms.ts'

export function clean(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

// Looks up the sender's room, and replies with the error if they aren't its host
export function asHost(socket: GameSocket, reply: (result: Result) => void, error: string) {
  const found = findRoom(socket)
  if (found?.room.hostId === socket.id) return found
  reply({ ok: false, error })
}
