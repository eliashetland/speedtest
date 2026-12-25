// The rooms that currently exist, and helpers for reading and updating them
import type { BombMode, ColorId, GameType, IntroStage, Phase, Player, Reflex, Settings, Survival } from '../../shared/events.ts'
import { COLORS, MIN_PLAYERS } from './config.ts'
import type { ChaosState } from './games/chaos/highlights.ts'
import type { BombState } from './games/bomb/bomb.ts'
import { arrangeTeams, emptyTeam, unevenTeams } from './games/chaos/teams.ts'
import type { DuelState } from './games/duel/duel.ts'
import type { SoloState } from './games/solo/solo.ts'
import type { WantedState } from './games/wanted/wanted.ts'
import { io, type GameSocket } from './io.ts'
import { announceOpenRooms } from './open-rooms.ts'

export interface Room {
  code: string
  hostId: string
  players: Map<string, Player> // keyed by socket id
  gameType: GameType
  /** The host's teams setting. Only Chaos uses it, see teamsOn */
  teams: boolean
  /** One per team, so its length is the number of teams */
  teamColors: (ColorId | null)[]
  /** Chaos: how many of each color are on the board in this game */
  perColor: number
  phase: Phase
  intro: IntroStage | null
  /** Who has their phone in place, and what to do once everyone has */
  placed: Set<string>
  afterPlaced?: () => void
  bombMode: BombMode
  /** Only for showing: a game starts with what is sent along with game:start */
  settings: Settings | null
  /** The host's choice to show the room to people without the code */
  listed: boolean
  /** The one pending timer: end of a Chaos game, or the next step of a duel */
  timer?: NodeJS.Timeout
  endsAt: number
  /** When each color last appeared on a screen */
  placedAt: Map<ColorId, number>
  chaos: ChaosState
  duel: DuelState
  survival: Survival | null
  bomb: BombState | null
  reflex: Reflex | null
  solo: SoloState | null
  wanted: WantedState | null
}

export const rooms = new Map<string, Room>()

// The players taking part, which leaves out a host who only manages
export function active(room: Room) {
  return [...room.players.values()].filter((p) => p.playing)
}

export function findRoom(socket: GameSocket) {
  for (const room of rooms.values()) {
    const player = room.players.get(socket.id)
    if (player) return { room, player }
  }
}

export const teamsOn = (room: Room) => room.teams && room.gameType === 'chaos'

// Without teams a color belongs to one player, so take it from all but the first
export function dropSharedColors(room: Room) {
  if (teamsOn(room)) return
  const taken = new Set<ColorId>()
  for (const player of room.players.values()) {
    if (player.color && taken.has(player.color)) player.color = null
    else if (player.color) taken.add(player.color)
  }
}

// Enough players, all with a color. With teams every team needs players, and they must be even
export function isReady(room: Room) {
  const players = active(room)
  if (players.length < MIN_PLAYERS[room.gameType] || players.some((p) => p.color === null)) return false
  return !teamsOn(room) || (!emptyTeam(room) && !unevenTeams(room))
}

// Sends everyone in the room its full current state
export function broadcast(room: Room) {
  // The teams stay as they are during a game, and while it is about to start
  if (room.phase === 'lobby' || room.phase === 'finished') arrangeTeams(room)
  const players = [...room.players.values()]
  const { code, hostId, gameType, phase } = room
  io.to(code).emit('lobby:update', {
    code,
    hostId,
    gameType,
    teams: teamsOn(room),
    phase,
    intro: room.intro,
    placed: [...room.placed],
    duel: room.duel.current,
    survival: room.survival,
    bomb: room.bomb?.current ?? null,
    reflex: room.reflex,
    solo: room.solo?.current ?? null,
    wanted: room.wanted?.current ?? null,
    timeLeft: phase === 'playing' || phase === 'intro' ? Math.max(0, room.endsAt - Date.now()) : 0,
    players,
    colors: COLORS,
    minPlayers: MIN_PLAYERS[gameType],
    listed: room.listed,
    bombMode: room.bombMode,
    settings: room.settings,
    ready: isReady(room),
    teamColors: room.teamColors,
    unevenTeams: teamsOn(room) && unevenTeams(room),
  })
  announceOpenRooms()
}
