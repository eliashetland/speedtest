import { Server, type Socket } from 'socket.io'
import type { ClientToServerEvents, Player, ServerToClientEvents } from '../../shared/events.ts'

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>

const port = Number(process.env.PORT ?? 3000)
// Comma-separated list of sites allowed to connect, e.g. https://you.github.io
const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',')
const io = new Server<ClientToServerEvents, ServerToClientEvents>(port, {
  cors: { origin: origins },
})

// lobby code -> socket id -> player
const lobbies = new Map<string, Map<string, Player>>()

function broadcast(code: string) {
  const players = [...(lobbies.get(code)?.values() ?? [])]
  io.to(code).emit('lobby:update', { code, players })
}

function leave(socket: GameSocket) {
  for (const [code, players] of lobbies) {
    if (!players.delete(socket.id)) continue
    socket.leave(code)
    if (players.size === 0) lobbies.delete(code)
    else broadcast(code)
  }
}

io.on('connection', (socket) => {
  socket.on('lobby:join', (name, code, reply) => {
    // Types are not checked at runtime, so validate what clients send
    if (typeof reply !== 'function') return
    if (typeof name !== 'string' || typeof code !== 'string') {
      return reply({ ok: false, error: 'Invalid request' })
    }
    name = name.trim().slice(0, 20)
    code = code.trim().toUpperCase().slice(0, 8)
    if (!name || !code) return reply({ ok: false, error: 'Name and code are required' })

    leave(socket)
    const players = lobbies.get(code) ?? new Map<string, Player>()
    lobbies.set(code, players)
    players.set(socket.id, { id: socket.id, name })
    socket.join(code)
    reply({ ok: true })
    broadcast(code)
  })

  socket.on('lobby:leave', () => leave(socket))
  socket.on('disconnect', () => leave(socket))
})

console.log(`Socket.IO server listening on :${port}`)
