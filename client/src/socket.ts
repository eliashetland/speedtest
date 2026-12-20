import { io, type Socket } from 'socket.io-client'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/events.ts'

// Set VITE_SERVER_URL when building for production
const url = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000'

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(url)
