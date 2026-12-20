import { Server, type Socket } from 'socket.io'
import { schedule, type Pair } from './schedule.ts'
import type { ClientToServerEvents, Color, ColorId, Duel, Duration, GameType, Highlight, Phase, Player, SlotIndex, Tap, ServerToClientEvents } from '../../shared/events.ts'

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>

const port = Number(process.env.PORT ?? 3000)
// Comma-separated list of sites allowed to connect, e.g. https://you.github.io
const origins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173').split(',')
const io = new Server<ClientToServerEvents, ServerToClientEvents>(port, {
  cors: { origin: origins },
})

const MIN_PLAYERS = 2
const GAME_TYPES: GameType[] = ['chaos', 'duel']
const MAX_DUELS = 30 // per player
const READY_MS = 2000 // names on screen before a duel, plus a random wait so nobody can time it
const WON_MS = 1500
const DURATIONS: Duration[] = [15, 30, 60] // seconds
const STREAK_STEP = 10
const COMEBACK_POINTS = 5
// One color per player, so this list also sets the maximum lobby size
const COLORS: Color[] = [
  { id: 'red', name: 'Red', hex: '#e53935' },
  { id: 'blue', name: 'Blue', hex: '#1e88e5' },
  { id: 'yellow', name: 'Yellow', hex: '#fdd835' },
  { id: 'green', name: 'Green', hex: '#43a047' },
  { id: 'purple', name: 'Purple', hex: '#8e24aa' },
  { id: 'orange', name: 'Orange', hex: '#fb8c00' },
  { id: 'pink', name: 'Pink', hex: '#ff4fa3' },
  { id: 'cyan', name: 'Cyan', hex: '#00d5ff' },
  { id: 'lime', name: 'Lime', hex: '#b6ff3b' },
  { id: 'brown', name: 'Brown', hex: '#8d5524' },
  { id: 'white', name: 'White', hex: '#ffffff' },
  { id: 'gray', name: 'Gray', hex: '#8a8f98' },
  { id: 'navy', name: 'Navy', hex: '#27348b' },
  { id: 'maroon', name: 'Maroon', hex: '#800f2f' },
  { id: 'teal', name: 'Teal', hex: '#00897b' },
  { id: 'lavender', name: 'Lavender', hex: '#c5a3ff' },
]

interface Room {
  hostId: string
  gameType: GameType
  phase: Phase
  endsAt: number
  timer?: NodeJS.Timeout
  // For highlights, reset each game
  placedAt: Map<ColorId, number> // when each color last appeared
  streak: { id: string; count: number }
  leader: string // the last player to take the sole lead
  duel: Duel | null
  duels: Pair[] // still to be played
  behind: Map<string, number> // furthest each player has trailed the leader
  players: Map<string, Player> // keyed by socket id
}

const lobbies = new Map<string, Room>()

// The players taking part, which leaves out a host who only manages
function active(room: Room) {
  return [...room.players.values()].filter((p) => p.playing)
}

function broadcast(code: string) {
  const room = lobbies.get(code)
  if (!room) return
  const players = [...room.players.values()]
  const inGame = active(room)
  const ready = inGame.length >= MIN_PLAYERS && inGame.every((p) => p.color !== null)
  const { hostId, gameType, phase, duel } = room
  const timeLeft = phase === 'playing' ? Math.max(0, room.endsAt - Date.now()) : 0
  io.to(code).emit('lobby:update', { code, hostId, gameType, phase, duel, timeLeft, players, colors: COLORS, minPlayers: MIN_PLAYERS, ready })
}

function findRoom(socket: GameSocket) {
  for (const [code, room] of lobbies) {
    const player = room.players.get(socket.id)
    if (player) return { code, room, player }
  }
}

// Puts a color in a random empty slot on anyone's screen
function place(room: Room, color: ColorId, avoid?: { player: Player; slot: SlotIndex }) {
  const empty: { player: Player; slot: SlotIndex }[] = []
  for (const player of active(room)) {
    for (const slot of [0, 1] as const) {
      const isAvoided = avoid?.player === player && avoid.slot === slot
      if (player.slots[slot] === null && !isAvoided) empty.push({ player, slot })
    }
  }
  const target = empty[Math.floor(Math.random() * empty.length)]
  if (!target) return
  target.player.slots[target.slot] = color
  room.placedAt.set(color, Date.now())
  return target
}

// Updates the stats after a point and returns the most notable thing about it, if any
function highlight(room: Room, scorer: Player): Highlight | undefined {
  const playerId = scorer.id
  room.streak = { id: playerId, count: room.streak.id === playerId ? room.streak.count + 1 : 1 }

  const players = active(room)
  const top = Math.max(...players.map((p) => p.score))
  for (const p of players) room.behind.set(p.id, Math.max(room.behind.get(p.id) ?? 0, top - p.score))
  const bestOther = Math.max(...players.filter((p) => p !== scorer).map((p) => p.score))
  // One point past a tie means this tap is what took the sole lead
  const tookLead = scorer.score === bestOther + 1
  // Retaking the lead after a tie is not news
  const newLeader = tookLead && room.leader !== playerId
  if (tookLead) room.leader = playerId

  if (tookLead && (room.behind.get(playerId) ?? 0) >= COMEBACK_POINTS) {
    room.behind.set(playerId, 0)
    return { kind: 'comeback', playerId }
  }
  const { count } = room.streak
  if (count % STREAK_STEP === 0) return { kind: 'streak', playerId, count }
  if (newLeader) return { kind: 'lead', playerId }
}

function finish(room: Room) {
  clearTimeout(room.timer)
  room.phase = 'finished'
  room.duel = null
  room.duels = []
  clearBoard(room)
}

function clearBoard(room: Room) {
  for (const player of room.players.values()) player.slots = [null, null]
}

// Both colors go to the same random phone, so neither tap has a faster connection
function deal(room: Room, pair: Pair) {
  const phones = active(room)
  const phone = phones[Math.floor(Math.random() * phones.length)]!
  const [a, b] = Math.random() < 0.5 ? pair : [pair[1], pair[0]]
  const colorA = room.players.get(a)!.color!
  const colorB = room.players.get(b)!.color!
  phone.slots = [colorA, colorB]
  room.placedAt.set(colorA, Date.now()).set(colorB, Date.now())
}

function nextDuel(code: string, room: Room) {
  clearTimeout(room.timer)
  const pair = room.duels.shift()
  if (!pair) {
    finish(room)
    return broadcast(code)
  }
  const duel: Duel = {
    number: (room.duel?.number ?? 0) + 1,
    total: (room.duel?.number ?? 0) + 1 + room.duels.length,
    playerIds: pair,
    stage: 'ready',
    winnerId: null,
    winnerMs: null,
  }
  room.duel = duel
  clearBoard(room)
  broadcast(code)
  room.timer = setTimeout(() => {
    duel.stage = 'live'
    deal(room, pair)
    broadcast(code)
  }, READY_MS + Math.random() * 1500)
}

// Keeps exactly one of each player's color on the board after someone leaves
function removeFromGame(code: string, room: Room, leaver: Player) {
  if (!leaver.playing) return
  if (active(room).length < MIN_PLAYERS) return finish(room)
  if (room.gameType === 'duel') {
    // Their remaining duels are dropped
    room.duels = room.duels.filter((pair) => !pair.includes(leaver.id))
    if (room.duel?.playerIds.includes(leaver.id)) return nextDuel(code, room)
    if (room.duel) {
      room.duel.total = room.duel.number + room.duels.length
      // The colors left with that phone, so show them on another one
      if (room.duel.stage === 'live' && leaver.slots.some(Boolean)) deal(room, room.duel.playerIds)
    }
    return
  }
  for (const player of room.players.values()) {
    for (const slot of [0, 1] as const) {
      if (player.slots[slot] === leaver.color) player.slots[slot] = null
    }
  }
  for (const color of leaver.slots) {
    if (color && color !== leaver.color) place(room, color)
  }
}

function leave(socket: GameSocket) {
  const found = findRoom(socket)
  if (!found) return
  const { code, room, player } = found
  room.players.delete(socket.id)
  socket.leave(code)
  const next = room.players.keys().next().value
  if (next === undefined) {
    clearTimeout(room.timer)
    lobbies.delete(code)
    return
  }
  // The longest-waiting player takes over as host
  if (room.hostId === socket.id) room.hostId = next
  if (room.phase === 'playing') removeFromGame(code, room, player)
  broadcast(code)
}

function enter(socket: GameSocket, code: string, room: Room, name: string) {
  room.players.set(socket.id, { id: socket.id, name, color: null, score: 0, playing: true, fastest: null, slots: [null, null] })
  socket.join(code)
}

// Types are not checked at runtime, so validate what clients send
function clean(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function newCode() {
  // No I, O, 0 or 1, which are easy to mix up when read aloud
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code: string
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  } while (lobbies.has(code))
  return code
}

io.on('connection', (socket) => {
  socket.on('lobby:create', (rawName, gameType, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    if (!name) return reply({ ok: false, error: 'Name is required' })
    if (!GAME_TYPES.includes(gameType)) return reply({ ok: false, error: 'Unknown game type' })

    leave(socket)
    const code = newCode()
    const room: Room = { hostId: socket.id, gameType, phase: 'lobby', endsAt: 0, placedAt: new Map(), streak: { id: '', count: 0 }, leader: '', duel: null, duels: [], behind: new Map(), players: new Map() }
    lobbies.set(code, room)
    enter(socket, code, room, name)
    reply({ ok: true, code })
    broadcast(code)
  })

  socket.on('lobby:join', (rawName, rawCode, reply) => {
    if (typeof reply !== 'function') return
    const name = clean(rawName, 20)
    const code = clean(rawCode, 8).toUpperCase()
    if (!name || !code) return reply({ ok: false, error: 'Name and code are required' })

    const room = lobbies.get(code)
    if (!room) return reply({ ok: false, error: 'No game with that code' })
    if (!room.players.has(socket.id)) {
      if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
      if (active(room).length >= COLORS.length) return reply({ ok: false, error: 'Lobby is full' })
      leave(socket)
      enter(socket, code, room, name)
    }
    reply({ ok: true })
    broadcast(code)
  })

  socket.on('lobby:color', (color, reply) => {
    if (typeof reply !== 'function') return
    if (!COLORS.some((c) => c.id === color)) return reply({ ok: false, error: 'Unknown color' })
    const found = findRoom(socket)
    if (!found) return reply({ ok: false, error: 'You are not in a lobby' })
    const { code, room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (!player.playing) return reply({ ok: false, error: 'You are only managing this game' })
    if ([...room.players.values()].some((p) => p !== player && p.color === color)) {
      return reply({ ok: false, error: 'Color is already taken' })
    }
    player.color = color
    reply({ ok: true })
    broadcast(code)
  })

  socket.on('game:start', (options, reply) => {
    if (typeof reply !== 'function') return
    const found = findRoom(socket)
    if (found?.room.hostId !== socket.id) return reply({ ok: false, error: 'Only the host can start' })
    const { room, code } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    const players = active(room)
    if (players.length < MIN_PLAYERS || players.some((p) => p.color === null)) {
      return reply({ ok: false, error: 'Not everyone is ready' })
    }

    const { duration, duels } = options ?? {}
    if (room.gameType === 'chaos' && !DURATIONS.includes(duration)) {
      return reply({ ok: false, error: 'Unknown game length' })
    }
    if (room.gameType === 'duel') {
      if (!Number.isInteger(duels) || duels < 1 || duels > MAX_DUELS) {
        return reply({ ok: false, error: 'Unknown number of duels' })
      }
      if ((players.length * duels) % 2 !== 0) {
        return reply({ ok: false, error: 'With an odd number of players, each needs an even number of duels' })
      }
    }

    room.phase = 'playing'
    room.streak = { id: '', count: 0 }
    room.behind.clear()
    room.leader = ''
    for (const player of players) {
      player.score = 0
      player.fastest = null
    }
    clearBoard(room)
    reply({ ok: true })

    if (room.gameType === 'duel') {
      room.duel = null
      room.duels = schedule(players.map((p) => p.id), duels)
      return nextDuel(code, room)
    }
    room.endsAt = Date.now() + duration * 1000
    room.timer = setTimeout(() => {
      finish(room)
      broadcast(code)
    }, duration * 1000)
    for (const player of players) place(room, player.color!)
    broadcast(code)
  })

  socket.on('game:press', (slot, color, phoneMs) => {
    if (slot !== 0 && slot !== 1) return
    const found = findRoom(socket)
    if (!found || found.room.phase !== 'playing') return
    const { code, room, player } = found
    // Ignore taps on a slot whose color has changed since the player saw it
    if (!color || player.slots[slot] !== color) return
    const owner = [...room.players.values()].find((p) => p.color === color)
    if (!owner) return
    owner.score++
    const elapsed = Date.now() - (room.placedAt.get(color) ?? Date.now())
    // Use the phone's own timing, which leaves out the network. It can't be longer
    // than the time the server saw pass.
    const timed = typeof phoneMs === 'number' && phoneMs >= 0 && phoneMs <= elapsed
    const ms = timed ? Math.round(phoneMs) : elapsed
    owner.fastest = Math.min(owner.fastest ?? ms, ms)

    if (room.duel) {
      room.duel.stage = 'won'
      room.duel.winnerId = owner.id
      room.duel.winnerMs = ms
      clearBoard(room)
      room.timer = setTimeout(() => nextDuel(code, room), WON_MS)
      return broadcast(code)
    }
    const moment = highlight(room, owner)
    if (moment && !room.players.get(room.hostId)?.playing) io.to(room.hostId).emit('game:highlight', moment)
    player.slots[slot] = null
    const target = place(room, color, { player, slot })
    const changes: Tap['changes'] = [{ playerId: player.id, slot, color: null }]
    if (target) changes.push({ playerId: target.player.id, slot: target.slot, color })
    io.to(code).emit('game:tap', { scorerId: owner.id, score: owner.score, fastest: owner.fastest!, changes })
  })

  socket.on('game:end', (reply) => {
    if (typeof reply !== 'function') return
    const found = findRoom(socket)
    if (found?.room.hostId !== socket.id) return reply({ ok: false, error: 'Only the host can end the game' })
    finish(found.room)
    found.room.phase = 'lobby'
    reply({ ok: true })
    broadcast(found.code)
  })

  socket.on('lobby:playing', (playing, reply) => {
    if (typeof reply !== 'function') return
    if (typeof playing !== 'boolean') return reply({ ok: false, error: 'Invalid request' })
    const found = findRoom(socket)
    if (found?.room.hostId !== socket.id) return reply({ ok: false, error: 'Only the host can change this' })
    const { code, room, player } = found
    if (room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (playing && !player.playing && active(room).length >= COLORS.length) {
      return reply({ ok: false, error: 'All player spots are taken' })
    }
    player.playing = playing
    if (!playing) player.color = null // frees it for someone else
    reply({ ok: true })
    broadcast(code)
  })

  socket.on('lobby:game', (gameType, reply) => {
    if (typeof reply !== 'function') return
    const found = findRoom(socket)
    if (found?.room.hostId !== socket.id) return reply({ ok: false, error: 'Only the host can change the game' })
    if (found.room.phase !== 'lobby') return reply({ ok: false, error: 'Game has already started' })
    if (!GAME_TYPES.includes(gameType)) return reply({ ok: false, error: 'Unknown game type' })
    found.room.gameType = gameType
    reply({ ok: true })
    broadcast(found.code)
  })

  socket.on('lobby:kick', (playerId, reply) => {
    if (typeof reply !== 'function') return
    const found = findRoom(socket)
    if (found?.room.hostId !== socket.id) return reply({ ok: false, error: 'Only the host can remove players' })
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
})

console.log(`Socket.IO server listening on :${port}`)
