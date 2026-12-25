export type ColorId =
  | 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange' | 'pink' | 'cyan'
  | 'lime' | 'brown' | 'white' | 'gray' | 'navy' | 'maroon' | 'teal' | 'lavender'

export type GameType = 'chaos' | 'duel' | 'last-standing' | 'bomb' | 'reflex' | 'solo' | 'wanted'

export type ReflexRounds = 3 | 5 | 10

/** Bomb: how many times a player can be blown up before they are out */
export type Lives = 1 | 3 | 5

export interface Reflex {
  round: number
  total: number
  /** Dark screens, then green, then the round's times */
  stage: 'wait' | 'go' | 'result'
  /** Reaction times by player id. Null means they tapped too early */
  times: Record<string, number | null>
  /** What each one who tapped in time got for this round, set with the result */
  points: Record<string, number>
  winnerId: string | null
}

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
  /** In a play-off, the place being played for. Null for an ordinary duel */
  place: number | null
  playerIds: [string, string]
  /** Names are shown, then the colors appear, then the winner is shown */
  stage: 'ready' | 'live' | 'won'
  winnerId: string | null
  /** The winner's reaction time in milliseconds, timed on the phone */
  winnerMs: number | null
  /** Who is up is not shown until one of them has won */
  secret: boolean
}

/** Wanted: take turns with all phones as one field, or everyone searching at the same time */
export type WantedMode = 'turns' | 'race'

/** Wanted: hard has a thicker crowd that overlaps and wanders */
export type WantedLevel = 'easy' | 'hard'

/** Wanted: find as many as you can, or be the fastest to find one */
export type WantedGoal = 'points' | 'time'

export interface Wanted {
  mode: WantedMode
  goal: WantedGoal
  level: WantedLevel
  /** The turn or round, and how many there are */
  number: number
  total: number
  /** Who is wanted is shown, then they search, and when all at once the times are shown */
  stage: 'ready' | 'live' | 'result'
  /** Take turns: whose turn it is */
  playerId: string | null
  /** The one icon to find */
  target: ColorId
  /** Decides how the crowd looks and moves */
  seed: number
  /** The time limit */
  seconds: number
  /** Take turns: how many have been found this turn */
  finds: number
  /** The phones taking part, from left to right */
  phoneIds: string[]
  /** All at once for points: how many each one has found. Their crowd is made by `seed` plus this */
  found: Record<string, number>
  /** For time: milliseconds each one took this round, and the points it gave */
  times: Record<string, number>
  points: Record<string, number>
}

export interface Solo {
  number: number
  total: number
  playerId: string
  /** The name is shown, then they play */
  stage: 'ready' | 'live'
  /** What color the bombs are this turn. Null for the ordinary red ones */
  mineColor: ColorId | null
}

/** What is shown between pressing start and the game: its rules, then where to put the
    phones, then 3, 2, 1 */
export type IntroStage = 'rules' | 'place' | 'countdown'

export type Phase = 'intro' | 'lobby' | 'playing' | 'finished'
export type Duration = 15 | 30 | 60
export type SlotIndex = 0 | 1

/** What one half of a screen holds. Mines are only in Solo */
export type Slot = ColorId | 'mine' | null

export interface Color {
  id: ColorId
  name: string
  hex: string
}

/** Solo: what a player has tapped this game */
export interface Tally {
  /** Their own color */
  hits: number
  /** Empty halves */
  misses: number
  mines: number
}

export interface Player {
  tally: Tally
  id: string
  name: string
  color: ColorId | null
  score: number
  /** Duel: points from the play-offs, which order players on the same score */
  tiebreak: number
  /** Chaos in teams: which team they are on, counted from 0 */
  team: number | null
  /** False for a host who only manages the game */
  playing: boolean
  /** Quickest tap this game in milliseconds, from the color appearing */
  fastest: number | null
  /** The two halves of this player's screen */
  slots: [Slot, Slot]
}

/** The host's choices for the next game, shown to everyone in the lobby */
export type Settings = Pick<StartOptions, 'duration' | 'duels' | 'rounds' | 'mines' | 'mineColored' | 'lives' | 'secret' | 'wantedMode' | 'wantedLevel' | 'wantedGoal' | 'wantedRounds'>

export interface StartOptions {
  /** Chaos: length of the game in seconds. Solo: length of each turn */
  duration: Duration
  /** Duel: how many duels each player gets */
  duels: number
  /** Duel: don't announce who is up */
  secret: boolean
  /** Solo: how many bombs that cost points are out at once. 0 for none */
  mines: number
  /** Solo: bombs have the color of whoever is playing, instead of red */
  mineColored: boolean
  /** Wanted: how it is played */
  wantedMode: WantedMode
  /** Wanted: how hard the icon is to find */
  wantedLevel: WantedLevel
  /** Wanted: what counts */
  wantedGoal: WantedGoal
  /** Wanted: how many rounds, which on all phones is how many turns each player gets */
  wantedRounds: number
  /** Reflex: how many rounds */
  rounds: ReflexRounds
  /** Bomb: lives each */
  lives: Lives
}

export interface Bomb extends Survival {
  mode: BombMode
  /** What each player started with */
  maxLives: Lives
  /** Lives left by player id */
  lives: Record<string, number>
  holderId: string | null
  /** Counts handovers, so a late tap can be told apart */
  passes: number
}

/** A room shown to people who haven't joined one */
export interface OpenRoom {
  code: string
  /** The host's name */
  host: string
  gameType: GameType
  players: number
}

export interface Lobby {
  /** Null until the host's phone has sent them */
  settings: Settings | null
  /** Bomb: the host's choice of how it is passed on */
  bombMode: BombMode
  /** Whether the room is in the list of open rooms */
  listed: boolean
  /** The current turn, when playing Solo */
  solo: Solo | null
  /** The current turn or round, when playing Wanted */
  wanted: Wanted | null
  /** Teams differ by more than one player, so the game can't start */
  unevenTeams: boolean
  /** Chaos in teams: players are divided into teams, and each team has a color */
  teams: boolean
  /** One per team, chosen by its players */
  teamColors: (ColorId | null)[]
  /** The current round, when playing Reflex */
  reflex: Reflex | null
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
  /** Set while the phase is 'intro' */
  intro: IntroStage | null
  /** Who has pressed ready, while the phones are being placed */
  placed: string[]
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

/** What changed on the board, by a tap or by itself. Much smaller than a full lobby update */
export interface Tap {
  scorerId: string
  score: number
  fastest: number | null
  /** Solo only: the scorer's counts */
  tally?: Tally
  changes: { playerId: string; slot: SlotIndex; color: Slot }[]
}

export interface ClientToServerEvents {
  /** `color` is the player's favorite, which they get if it is free */
  'lobby:create': (name: string, color: ColorId | null, reply: (result: CreateResult) => void) => void
  'lobby:join': (name: string, code: string, color: ColorId | null, reply: (result: Result) => void) => void
  'lobby:color': (color: ColorId, reply: (result: Result) => void) => void
  'lobby:leave': () => void
  /** Host only. Whether the host takes part or only manages */
  'lobby:playing': (playing: boolean, reply: (result: Result) => void) => void
  /** Host only. Turns teams on or off */
  'lobby:teams': (teams: boolean, reply: (result: Result) => void) => void
  /** Host only. Passes on what is picked, so the others can see it */
  'lobby:settings': (settings: Settings, reply: (result: Result) => void) => void
  /** Host only. How many teams there are */
  'lobby:teamCount': (count: number, reply: (result: Result) => void) => void
  /** Moves you to another team */
  'lobby:team': (team: number, reply: (result: Result) => void) => void
  /** Host only. Shows or hides the room in the list of open rooms */
  'lobby:listed': (listed: boolean, reply: (result: Result) => void) => void
  /** Start or stop receiving the list of open rooms */
  'rooms:watch': () => void
  'rooms:unwatch': () => void
  /** Host only. Bomb: how it is passed on */
  'lobby:bombMode': (mode: BombMode, reply: (result: Result) => void) => void
  /** Changes your own name */
  'lobby:name': (name: string, reply: (result: Result) => void) => void
  /** Host only */
  'lobby:game': (gameType: GameType, reply: (result: Result) => void) => void
  /** Host only */
  'lobby:kick': (playerId: string, reply: (result: Result) => void) => void
  /** Host only */
  'game:start': (options: StartOptions, reply: (result: Result) => void) => void
  /** A null color is a tap on an empty half. `ms` is the time from the color showing to the tap, or null if unknown */
  'game:press': (slot: SlotIndex, color: Slot, ms: number | null) => void
  /** `pass` is the handover being answered. `targetId` is only used in targeted mode, where null
      is the bomb button, which blows up the holder */
  'bomb:pass': (pass: number, targetId: string | null) => void
  /** My phone is in place */
  'intro:ready': () => void
  /** A tap on an icon in the crowd that `seed` made */
  'wanted:tap': (seed: number, color: ColorId) => void
  /** `ms` is timed on the phone. Null means the screen wasn't green yet */
  'reflex:tap': (round: number, ms: number | null) => void
  /** Host only. Returns everyone to the lobby */
  'game:end': (reply: (result: Result) => void) => void
}

export interface ServerToClientEvents {
  /** The colors to choose from, sent on connecting */
  colors: (colors: Color[]) => void
  'lobby:update': (lobby: Lobby) => void
  'rooms:open': (rooms: OpenRoom[]) => void
  'game:tap': (tap: Tap) => void
  'game:highlight': (highlight: Highlight) => void
  /** Sent to a player the host removed */
  'lobby:kicked': () => void
}
