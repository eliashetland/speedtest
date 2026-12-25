// Everything that happens before a game starts
import { BOMB_MODES, COLORS, BOMB_LIVES, DURATIONS, GAME_TYPES, MAX_MINES, MAX_TEAMS, MAX_WANTED_ROUNDS, WANTED_GOALS, WANTED_LEVELS, WANTED_MODES } from '../config.ts'
import { io, type GameSocket } from '../io.ts'
import { createRoom, enter, leave } from '../membership.ts'
import { openRooms, WATCHERS } from '../open-rooms.ts'
import type { ColorId, Player } from '../../../shared/events.ts'
import { active, broadcast, dropSharedColors, findRoom, rooms, teamsOn, type Room } from '../rooms.ts'
import { asHost, clean } from './validate.ts'

// The color a player had when they stopped playing
const setAside = new WeakMap<Player, ColorId>()

// Gives a player the color they asked for, if it is one and nobody else has it
function claim(room: Room, player: Player, color: unknown) {
  const known = COLORS.find((c) => c.id === color)
  const taken = !teamsOn(room) && [...room.players.values()].some((p) => p !== player && p.color === known?.id)
  if (known && !taken) player.color = known.id
}

export function lobbyHandlers(socket: GameSocket) {
  socket.emit('colors', COLORS)

  socket.on('lobby:create', (rawName, color, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    if (!name) return reply({ ok: false, error: 'Name is required' })

    leave(socket)
    const room = createRoom(socket.id)
    claim(room, enter(socket, room, name), color)
    reply({ ok: true, code: room.code })
    broadcast(room)
  })

  socket.on('lobby:join', (rawName, rawCode, color, reply) => {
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
      claim(room, enter(socket, room, name), color)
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
    if (teamsOn(room)) {
      // The color is the whole team's
      if (player.team === null) return reply({ ok: false, error: 'You are not on a team' })
      if (room.teamColors.some((c, team) => c === color && team !== player.team)) {
        return reply({ ok: false, error: 'Another team has that color' })
      }
      room.teamColors[player.team] = color
    } else if ([...room.players.values()].some((p) => p !== player && p.color === color)) {
      return reply({ ok: false, error: 'Color is already taken' })
    } else {
      player.color = color
    }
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
    if (!playing) {
      if (player.color) setAside.set(player, player.color)
      player.color = null // frees it for someone else
    } else {
      claim(room, player, setAside.get(player)) // back again, unless it was taken meanwhile
    }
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

  socket.on('lobby:settings', (settings, reply) => {
    if (typeof reply !== 'function') return
    const { duration, duels, rounds, mines, mineColored, lives, secret, wantedMode, wantedLevel, wantedGoal, wantedRounds } = settings ?? {}
    const valid =
      DURATIONS.includes(duration) && Number.isInteger(duels) && duels >= 1 && duels <= 30 && [3, 5, 10].includes(rounds) && Number.isInteger(mines) && mines >= 0 && mines <= MAX_MINES && typeof mineColored === 'boolean' && BOMB_LIVES.includes(lives) && typeof secret === 'boolean' && WANTED_MODES.includes(wantedMode) && WANTED_LEVELS.includes(wantedLevel) && WANTED_GOALS.includes(wantedGoal) && Number.isInteger(wantedRounds) && wantedRounds >= 1 && wantedRounds <= MAX_WANTED_ROUNDS
    if (!valid) return reply({ ok: false, error: 'Invalid request' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    room.settings = { duration, duels, rounds, mines, mineColored, lives, secret, wantedMode, wantedLevel, wantedGoal, wantedRounds }
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:teamCount', (count, reply) => {
    if (typeof reply !== 'function') return
    if (!Number.isInteger(count) || count < 2 || count > MAX_TEAMS) return reply({ ok: false, error: 'Invalid number of teams' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    room.teamColors = Array.from({ length: count }, (_, team) => room.teamColors[team] ?? null)
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:team', (team, reply) => {
    if (typeof reply !== 'function') return
    const found = findRoom(socket)
    if (!found) return reply({ ok: false, error: 'You are not in a lobby' })
    const { room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (!teamsOn(room) || !player.playing || !Number.isInteger(team) || team < 0 || team >= room.teamColors.length) {
      return reply({ ok: false, error: 'No such team' })
    }
    player.team = team
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:listed', (listed, reply) => {
    if (typeof reply !== 'function') return
    if (typeof listed !== 'boolean') return reply({ ok: false, error: 'Invalid request' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    room.listed = listed
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('rooms:watch', () => {
    socket.join(WATCHERS)
    socket.emit('rooms:open', openRooms())
  })

  socket.on('rooms:unwatch', () => {
    socket.leave(WATCHERS)
  })

  socket.on('lobby:bombMode', (mode, reply) => {
    if (typeof reply !== 'function') return
    if (!BOMB_MODES.includes(mode)) return reply({ ok: false, error: 'Unknown bomb mode' })
    const found = asHost(socket, reply, 'Only the host can change this')
    if (!found) return
    const { room } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    room.bombMode = mode
    reply({ ok: true })
    broadcast(room)
  })

  socket.on('lobby:name', (rawName, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    if (!name) return reply({ ok: false, error: 'Name is required' })
    const found = findRoom(socket)
    if (!found) return reply({ ok: false, error: 'You are not in a lobby' })
    const { room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    player.name = name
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
