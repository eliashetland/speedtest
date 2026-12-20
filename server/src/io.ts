// The Socket.IO server
import { createServer } from 'node:http'
import { Server, type Socket } from 'socket.io'
import type { ClientToServerEvents, ServerToClientEvents } from '../../shared/events.ts'

export type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>

export const port = Number(process.env.PORT ?? 3000)
// Comma-separated list of sites allowed to connect, e.g. https://you.github.io
const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',')

// Plain requests, for checking that the server is up. Socket.IO takes its own path first
const http = createServer((req, res) => {
  const found = req.method === 'GET' && req.url === '/'
  res.writeHead(found ? 200 : 404, { 'content-type': 'text/plain' })
  res.end(found ? 'Server is running' : 'Not found')
})
http.listen(port)

export const io = new Server<ClientToServerEvents, ServerToClientEvents>(http, {
  cors: { origin: origins },
})
