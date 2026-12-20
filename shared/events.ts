export type ColorId =
  | 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange' | 'pink' | 'cyan'
  | 'lime' | 'brown' | 'white' | 'gray' | 'navy' | 'maroon' | 'teal' | 'lavender'

export type GameType = 'chaos' | 'duel' | 'last-standing' | 'bomb'

/** How the bomb moves: in a set order, or to whoever the holder picks */
export type BombMode = 'order' | 'targeted'

export interface Survival {
  round: number
  /** The players still in */
  aliveIds: string[]
  /** Waiting for the colors, then tapping them, then showing who is out */
  stage: 'ready' | 'live' | 'out'
  outId: string | null
}

export interface Duel {
  number: number
  total: number
  playerIds: [string, string]
  /** Names are shown, then the colors appear, then the winner is shown */
  stage: 'ready' | 'live' | 'won'
  winnerId: string | null
  /** The winner's reaction time in milliseconds, timed on the phone */
  winnerMs: number | null
}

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

export interface StartOptions {
  /** Chaos: length of the game in seconds */
  duration: Duration
  /** Duel: how many duels each player gets */
  duels: number
  /** Bomb: how it is passed on */
  bombMode: BombMode
}

export interface Bomb extends Survival {
  mode: BombMode
  holderId: string | null
  /** The half of the holder's screen the bomb is on */
  slot: SlotIndex
  /** Counts handovers, so a late tap can be told apart */
  passes: number
}

export interface Lobby {
  /** The current round, when playing Bomb */
  bomb: Bomb | null
  /** The current round, when playing Last Man Standing */
  survival: Survival | null
  /** The current duel, when playing Duel */
  duel: Duel | null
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
  'game:start': (options: StartOptions, reply: (result: Result) => void) => void
  /** `ms` is the time from the color showing to the tap, or null if unknown */
  'game:press': (slot: SlotIndex, color: ColorId, ms: number | null) => void
  /** `pass` is the handover being answered. `targetId` is only used in targeted mode */
  'bomb:pass': (pass: number, targetId: string | null) => void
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
