// Where the server starts
import { lobbyHandlers } from './handlers/lobby.ts'
import { matchHandlers } from './handlers/match.ts'
import { io, port } from './io.ts'

io.on('connection', (socket) => {
  lobbyHandlers(socket)
  matchHandlers(socket)
})

console.log(`Socket.IO server listening on :${port}`)
