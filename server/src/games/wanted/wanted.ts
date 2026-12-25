// Wanted: find one icon in a moving crowd. Either players take turns, with all the phones as one
// big field, or everyone searches at once, each on their own phone. What counts is either how
// many they find before time is up, or how fast they find one.
// The server only picks the icon and a seed; each phone works out the movement from those.
import type { Player, Wanted, WantedMode } from '../../../../shared/events.ts'
import { COLORS, DURATIONS, MAX_WANTED_ROUNDS, WANTED_GOALS, WANTED_LEVELS, WANTED_MODES } from '../../config.ts'
import { active, broadcast, type Room } from '../../rooms.ts'
import { finish } from '../board.ts'
import type { Game } from '../types.ts'

const READY_MS = 3000 // to see who is wanted
const RESULT_MS = 3500 // to see who was fastest

export interface WantedState {
  current: Wanted
  /** Take turns: player ids still to play */
  queue: string[]
  /** When the icons started moving */
  startedAt: number
}

const newSeed = () => Math.floor(Math.random() * 2 ** 31)

function goLive(room: Room, onTimeUp: (room: Room) => void) {
  const state = room.wanted!
  const { current } = state
  current.stage = 'live'
  current.seed = newSeed()
  state.startedAt = Date.now()
  room.endsAt = state.startedAt + current.seconds * 1000
  room.timer = setTimeout(() => onTimeUp(room), current.seconds * 1000)
  broadcast(room)
}

function end(room: Room) {
  finish(room)
  broadcast(room)
}

// The next player's turn, or the next round
function next(room: Room) {
  clearTimeout(room.timer)
  const state = room.wanted!
  const { current } = state
  const turns = current.mode === 'turns'
  // Taking turns for time, a round lasts until everyone has had one
  if (!turns || current.goal === 'points' || !state.queue.length) {
    if (turns && current.goal === 'points') {
      if (!state.queue.length) return end(room)
      current.total = current.number + state.queue.length
    } else {
      if (current.number >= current.total) return end(room)
      if (turns) state.queue = [...current.phoneIds]
      else current.target = COLORS[Math.floor(Math.random() * COLORS.length)]!.id
    }
    current.number++
    current.times = {}
    current.points = {}
    current.found = {}
  }
  if (turns) {
    current.playerId = state.queue.shift()!
    current.target = room.players.get(current.playerId)!.color!
  }
  current.stage = 'ready'
  current.finds = 0
  room.endsAt = Date.now() + READY_MS
  broadcast(room)
  const onTimeUp = !turns ? showResult : current.goal === 'points' ? next : turnOver
  room.timer = setTimeout(() => goLive(room, onTimeUp), READY_MS)
}

// Taking turns for time: found or not, on to the next, or to the times once all have had a go
function turnOver(room: Room) {
  if (room.wanted!.queue.length) next(room)
  else showResult(room)
}

// The end of a round. For time, the fastest gets as many points as there are players, the next one less, and so
// on. Not finding it gives nothing
function showResult(room: Room) {
  clearTimeout(room.timer)
  const { current } = room.wanted!
  const players = active(room).length
  Object.entries(current.times)
    .sort(([, a], [, b]) => a - b)
    .forEach(([id, ms], place) => {
      const player = room.players.get(id)
      if (!player) return
      const points = Math.max(1, players - place)
      current.points[id] = points
      player.score += points
      player.fastest = Math.min(player.fastest ?? ms, ms)
    })
  current.stage = 'result'
  room.endsAt = Date.now() + RESULT_MS
  broadcast(room)
  room.timer = setTimeout(() => next(room), RESULT_MS)
}

const everyoneFound = (room: Room) => active(room).every((p) => p.id in room.wanted!.current.times)

// A tap on an icon. `seed` says which crowd it was in, so a late tap does nothing
export function wantedTap(room: Room, player: Player, seed: number, color: unknown) {
  const state = room.wanted
  if (!state || !player.playing) return
  const { current } = state
  if (current.stage !== 'live') return
  const right = color === current.target

  if (current.mode === 'turns') {
    // Any phone can be tapped, and it counts for whoever's turn it is
    if (seed !== current.seed) return
    const turn = room.players.get(current.playerId!)!
    if (current.goal === 'time') {
      if (!right) return
      current.times[turn.id] = Date.now() - state.startedAt
      return turnOver(room)
    }
    if (right) {
      turn.score++
      current.finds++
      current.seed = newSeed()
    } else turn.score = Math.max(0, turn.score - 1)
    return broadcast(room)
  }

  if (current.goal === 'points') {
    // Each is at their own place in the same series of crowds
    const found = current.found[player.id] ?? 0
    if (seed !== current.seed + found) return
    if (right) {
      player.score++
      current.found[player.id] = found + 1
    } else player.score = Math.max(0, player.score - 1)
    return broadcast(room)
  }

  if (seed !== current.seed || !right || player.id in current.times) return
  current.times[player.id] = Date.now() - state.startedAt
  if (everyoneFound(room)) return showResult(room)
  broadcast(room)
}

export const wanted: Game = {
  check({ duration, wantedMode, wantedLevel, wantedGoal, wantedRounds }) {
    if (!WANTED_GOALS.includes(wantedGoal)) return 'Unknown scoring'
    if (!WANTED_LEVELS.includes(wantedLevel)) return 'Unknown difficulty'
    if (!WANTED_MODES.includes(wantedMode)) return 'Unknown way to play'
    if (!DURATIONS.includes(duration)) return 'Unknown game length'
    const valid = Number.isInteger(wantedRounds) && wantedRounds >= 1 && wantedRounds <= MAX_WANTED_ROUNDS
    return valid ? null : 'Unknown number of rounds'
  },

  start(room, { duration, wantedMode, wantedLevel, wantedGoal, wantedRounds }) {
    const ids = active(room).map((p) => p.id)
    const mode: WantedMode = wantedMode
    const current: Wanted = { mode, goal: wantedGoal, level: wantedLevel, number: 0, total: mode === 'turns' && wantedGoal === 'points' ? ids.length * wantedRounds : wantedRounds, stage: 'ready', playerId: null, target: 'red', seed: 0, seconds: duration, finds: 0, found: {}, phoneIds: ids, times: {}, points: {} }
    room.wanted = { current, queue: mode === 'turns' && wantedGoal === 'points' ? Array.from({ length: wantedRounds }, () => ids).flat() : [], startedAt: 0 }
    next(room)
  },

  // Wanted has no colors on the board
  tapped() {},

  playerLeft(room, leaver) {
    const state = room.wanted!
    const { current } = state
    current.phoneIds = current.phoneIds.filter((id) => id !== leaver.id)
    delete current.times[leaver.id]
    state.queue = state.queue.filter((id) => id !== leaver.id)
    if (current.mode === 'turns') {
      const theirTurn = current.playerId === leaver.id && current.stage !== 'result'
      if (current.goal === 'points') {
        if (theirTurn) return next(room)
        current.total = current.number + state.queue.length
      } else if (theirTurn) turnOver(room)
    } else if (current.goal === 'time' && current.stage === 'live' && everyoneFound(room)) showResult(room)
  },
}
