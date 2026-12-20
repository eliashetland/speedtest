// The Socket.IO server
import { Server, type Socket } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/events.ts'

export type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>

export const port = Number(process.env.PORT ?? 3000)
// Comma-separated list of sites allowed to connect, e.g. https://you.github.io
const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',')

export const io = new Server<ClientToServerEvents, ServerToClientEvents>(port, {
  cors: { origin: origins },
})
