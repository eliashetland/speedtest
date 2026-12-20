export type ColorId =
  | 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange' | 'pink' | 'cyan'
  | 'lime' | 'brown' | 'white' | 'gray' | 'navy' | 'maroon' | 'teal' | 'lavender'

export type GameType = 'chaos'

export type Phase = 'lobby' | 'playing' | 'finished'
export type Duration = 15 | 30 | 60
export type SlotIndex = 0 | 1

export interface Color {
  id: ColorId
  name: string
  hex: string
}

export interface Player {
  id: string
  name: string
  color: ColorId | null
  score: number
  /** False for a host who only manages the game */
  playing: boolean
  /** Quickest tap this game in milliseconds, from the color appearing */
  fastest: number | null
  /** The two halves of this player's screen */
  slots: [ColorId | null, ColorId | null]
}

export interface Lobby {
  code: string
  hostId: string
  gameType: GameType
  phase: Phase
  /** Milliseconds left of the game when this update was sent */
  timeLeft: number
  players: Player[]
  colors: Color[]
  minPlayers: number
  /** Enough players, and all of them have picked a color */
  ready: boolean
}

export type Result = { ok: true } | { ok: false; error: string }

export type CreateResult = { ok: true; code: string } | { ok: false; error: string }

/** A moment worth calling out to a managing host */
export type Highlight =
  | { kind: 'streak'; playerId: string; count: number }
  | { kind: 'comeback' | 'lead'; playerId: string }

/** What one tap changed. Much smaller than a full lobby update */
export interface Tap {
  scorerId: string
  score: number
  fastest: number
  changes: { playerId: string; slot: SlotIndex; color: ColorId | null }[]
}

export interface ClientToServerEvents {
  'lobby:create': (name: string, gameType: GameType, reply: (result: CreateResult) => void) => void
  'lobby:join': (name: string, code: string, reply: (result: Result) => void) => void
  'lobby:color': (color: ColorId, reply: (result: Result) => void) => void
  'lobby:leave': () => void
  /** Host only. Whether the host takes part or only manages */
  'lobby:playing': (playing: boolean, reply: (result: Result) => void) => void
  /** Host only */
  'lobby:game': (gameType: GameType, reply: (result: Result) => void) => void
  /** Host only */
  'lobby:kick': (playerId: string, reply: (result: Result) => void) => void
  /** Host only */
  'game:start': (duration: Duration, reply: (result: Result) => void) => void
  'game:press': (slot: SlotIndex, color: ColorId) => void
  /** Host only. Returns everyone to the lobby */
  'game:end': (reply: (result: Result) => void) => void
}

export interface ServerToClientEvents {
  'lobby:update': (lobby: Lobby) => void
  'game:tap': (tap: Tap) => void
  'game:highlight': (highlight: Highlight) => void
  /** Sent to a player the host removed */
  'lobby:kicked': () => void
}
