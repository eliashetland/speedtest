// Everything that happens before a game starts
import { COLORS, GAME_TYPES } from '../config.ts'
import { io, type GameSocket } from '../io.ts'
import { createRoom, enter, leave } from '../membership.ts'
import { active, broadcast, dropSharedColors, findRoom, rooms, teamsOn } from '../rooms.ts'
import { asHost, clean } from './validate.ts'

export function lobbyHandlers(socket: GameSocket) {
  socket.on('lobby:create', (rawName, gameType, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    if (!name) return reply({ ok: false, error: 'Name is required' })
    if (!GAME_TYPES.includes(gameType)) return reply({ ok: false, error: 'Unknown game type' })

    leave(socket)
    const room = createRoom(socket.id, gameType)
    enter(socket, room, name)
    reply({ ok: true, code: room.code })
    broadcast(room)
  })

  socket.on('lobby:join', (rawName, rawCode, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    const code = clean(rawCode, 8).toUpperCase()
    if (!name || !code) return reply({ ok: false, error: 'Name and code are required' })

    const room = rooms.get(code)
    if (!room) return reply({ ok: false, error: 'No game with that code' })
    if (!room.players.has(socket.id)) {
      if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
      if (active(room).length >= COLORS.length) return reply({ ok: false, error: 'Lobby is full' })
      leave(socket)
      enter(socket, room, name)
    }
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:color', (color, reply) => {
    if (typeof reply !== 'function') return
    if (!COLORS.some((c) => c.id === color)) return reply({ ok: false, error: 'Unknown color' })
    const found = findRoom(socket)
    if (!found) return reply({ ok: false, error: 'You are not in a lobby' })
    const { room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (!player.playing) return reply({ ok: false, error: 'You are only managing this game' })
    if (!teamsOn(room) && [...room.players.values()].some((p) => p !== player && p.color === color)) {
      return reply({ ok: false, error: 'Color is already taken' })
    }
    player.color = color
    reply({ ok: true })
    broadcast(room)
  })

  // Host only: play, or only manage
  socket.on('lobby:playing', (playing, reply) => {
    if (typeof reply !== 'function') return
    if (typeof playing !== 'boolean') return reply({ ok: false, error: 'Invalid request' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (playing && !player.playing && active(room).length >= COLORS.length) {
      return reply({ ok: false, error: 'All player spots are taken' })
    }
    player.playing = playing
    if (!playing) player.color = null // frees it for someone else
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:teams', (teams, reply) => {
    if (typeof reply !== 'function') return
    if (typeof teams !== 'boolean') return reply({ ok: false, error: 'Invalid request' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    room.teams = teams
    dropSharedColors(room)
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:game', (gameType, reply) => {
    if (typeof reply !== 'function') return
    const found = asHost(socket, reply, 'Only the host can change the game')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (!GAME_TYPES.includes(gameType)) return reply({ ok: false, error: 'Unknown game type' })
    room.gameType = gameType
    dropSharedColors(room)
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:kick', (playerId, reply) => {
    if (typeof reply !== 'function') return
    const found = asHost(socket, reply, 'Only the host can remove players')
    if (!found) return
    const target = io.sockets.sockets.get(playerId)
    if (playerId === socket.id || !found.room.players.has(playerId) || !target) {
      return reply({ ok: false, error: 'Player not found' })
    }
    leave(target)
    target.emit('lobby:kicked')
    reply({ ok: true })
  })

  socket.on('lobby:leave', () => leave(socket))
  socket.on('disconnect', () => leave(socket))
}
