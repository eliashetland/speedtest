import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../../../shared/events.ts'

// Set VITE_SERVER_URL when building for production.
// In "lan" mode the dev server forwards to the game server, so the page's own address is used.
const url =
  import.meta.env.MODE === 'lan'
    ? location.origin
    : import.meta.env.VITE_SERVER_URL || `http://${location.hostname}:3000`

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(url, {
  // Skip the slower HTTP polling that Socket.IO otherwise starts with
  transports: ['websocket'],
})
