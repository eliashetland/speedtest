// The app's state, and everything it can ask the server to do
import { flushSync } from 'svelte'
import type { BombMode, Color, ColorId, Duration, Lives, GameType, Lobby, ReflexRounds, Result, Tap, WantedGoal, WantedLevel, WantedMode } from '../../../shared/events.ts'
import { goFullscreen } from './fullscreen'
import { MAX_DUELS, MAX_MINES } from './options'
import { roomFromLink } from './room-link'
import { loadColor, loadName, saveColor, saveName } from './preferences'
import { socket } from './socket'

// Set when the page was opened from a room's QR code
const linked = roomFromLink(location.href)
// Drop the room from the address, so a reload starts fresh
if (linked) history.replaceState(null, '', location.pathname)

class Session {
  // Before being in a room
  mode = $state<'menu' | 'join'>('menu')
  name = $state(loadName())
  /** The color asked for on entering a room */
  favorite = $state(loadColor())
  /** Every color there is, from the server */
  colors = $state<Color[]>([])
  code = $state(linked)
  /** Waiting for the server to answer a join, so a QR code in view isn't sent over and over */
  joining = false

  // In a room
  lobby = $state<Lobby | null>(null)
  timeLeft = $state(0)
  error = $state('')
  connected = $state(socket.connected)

  // Host settings, kept between games
  duration = $state<Duration>(15)
  rounds = $state<ReflexRounds>(5)
  /** Solo only */
  chosenMines = $state(0)
  mineColored = $state(false)
  /** Bomb only */
  lives = $state<Lives>(1)
  /** Wanted only */
  wantedMode = $state<WantedMode>('turns')
  wantedLevel = $state<WantedLevel>('easy')
  wantedGoal = $state<WantedGoal>('points')
  /** Wanted on all phones */
  wantedRounds = $state(1)
  /** Duel only */
  secret = $state(false)
  /** Unset means everyone meets every opponent twice */
  chosenDuels = $state<number | null>(null)

  me = $derived(this.lobby?.players.find((p) => p.id === socket.id))
  isHost = $derived(this.lobby?.hostId === socket.id)
  /** The players taking part, which leaves out a host who only manages */
  contestants = $derived(this.lobby?.players.filter((p) => p.playing) ?? [])

  // One half of one screen is left for the color
  maxMines = $derived(Math.max(0, Math.min(MAX_MINES, this.contestants.length * 2 - 1)))
  mines = $derived(Math.min(this.chosenMines, this.maxMines))

  // With an odd number of players, only even numbers of duels add up
  duelStep = $derived(this.contestants.length % 2 ? 2 : 1)
  duels = $derived.by(() => {
    const everyoneTwice = Math.min(MAX_DUELS, Math.max(1, this.contestants.length - 1) * 2)
    return Math.min(MAX_DUELS, Math.ceil((this.chosenDuels ?? everyoneTwice) / this.duelStep) * this.duelStep)
  })

  isMe = (playerId: string) => playerId === socket.id
  colorOf = (id: ColorId | null) => this.lobby?.colors.find((c) => c.id === id)

  show(mode: typeof this.mode) {
    this.mode = mode
    if (mode === 'menu') this.code = ''
    this.error = ''
  }

  create() {
    saveName(this.name)
    this.error = ''
    socket.emit('lobby:create', this.name, this.favorite, (result) => {
      if (result.ok) this.code = result.code
      else this.error = result.error
    })
  }

  join(previousColor?: ColorId | null) {
    if (this.joining) return
    this.joining = true
    saveName(this.name)
    this.error = ''
    socket.emit('lobby:join', this.name, this.code, previousColor ?? this.favorite, (result) => {
      this.joining = false
      if (!result.ok) {
        // A first attempt goes to the code screen, a failed rejoin to the start screen
        const rejoining = this.lobby !== null
        this.lobby = null
        if (rejoining) this.show('menu')
        else this.mode = 'join'
        this.error = result.error
      }
    })
  }

  leave() {
    socket.emit('lobby:leave')
    this.lobby = null
    this.show('menu')
  }

  // Shows the server's reason when it says no
  private reply = (result: Result) => {
    if (!result.ok) this.error = result.error
  }

  rename(name: string) {
    this.error = ''
    socket.emit('lobby:name', name, (result) => {
      if (!result.ok) return this.reply(result)
      // Kept for next time, and for rejoining after a lost connection
      this.name = name
      saveName(name)
    })
  }

  setFavorite(color: ColorId | null) {
    this.favorite = color
    saveColor(color)
  }

  pickColor(color: ColorId) {
    // The first color ever picked becomes the favorite, until another is chosen on the start screen
    if (!this.favorite) this.setFavorite(color)
    this.error = ''
    socket.emit('lobby:color', color, this.reply)
  }

  setPlaying(playing: boolean) {
    this.error = ''
    socket.emit('lobby:playing', playing, this.reply)
  }

  setTeams(teams: boolean) {
    this.error = ''
    socket.emit('lobby:teams', teams, this.reply)
  }

  /** Sends the host's choices on, for the others to see */
  shareSettings() {
    const { duration, duels, rounds, mines, mineColored, lives, secret, wantedMode, wantedLevel, wantedGoal, wantedRounds } = this
    // Sent in the background, so a refusal is no news to the host: the game may just have started
    socket.emit('lobby:settings', { duration, duels, rounds, mines, mineColored, lives, secret, wantedMode, wantedLevel, wantedGoal, wantedRounds }, () => {})
  }

  setTeamCount(count: number) {
    this.error = ''
    socket.emit('lobby:teamCount', count, this.reply)
  }

  joinTeam(team: number) {
    this.error = ''
    socket.emit('lobby:team', team, this.reply)
  }

  setListed(listed: boolean) {
    this.error = ''
    socket.emit('lobby:listed', listed, this.reply)
  }

  setBombMode(mode: BombMode) {
    this.error = ''
    socket.emit('lobby:bombMode', mode, this.reply)
  }

  changeGame(gameType: GameType) {
    this.error = ''
    socket.emit('lobby:game', gameType, this.reply)
  }

  kick(playerId: string) {
    this.error = ''
    socket.emit('lobby:kick', playerId, this.reply)
  }

  start() {
    goFullscreen()
    this.error = ''
    socket.emit('game:start', { duration: this.duration, duels: this.duels, rounds: this.rounds, mines: this.mines, mineColored: this.mineColored, lives: this.lives, secret: this.secret, wantedMode: this.wantedMode, wantedLevel: this.wantedLevel, wantedGoal: this.wantedGoal, wantedRounds: this.wantedRounds }, this.reply)
  }

  end() {
    this.error = ''
    socket.emit('game:end', this.reply)
  }

  /** Starts listening to the server. Returns a function that stops again */
  listen() {
    const onConnect = () => {
      this.connected = true
      // An answer that was on its way when the connection dropped never arrives
      this.joining = false
      // The server forgets us on disconnect, so rejoin after a reconnect
      if (this.lobby) {
        this.code = this.lobby.code
        this.join(this.me?.color)
      }
    }
    const onDisconnect = () => (this.connected = false)
    const onUpdate = (next: Lobby) => {
      // Turning teams off takes away shared colors, so whoever lost theirs asks for their
      // favorite. If someone else has it, they pick another
      const me = next.players.find((p) => p.id === socket.id)
      if (this.lobby?.teams && !next.teams && me?.playing && !me.color && this.favorite) {
        socket.emit('lobby:color', this.favorite, () => {})
      }
      this.lobby = next
      this.timeLeft = next.timeLeft
    }
    const onColors = (colors: Color[]) => (this.colors = colors)
    const onKicked = () => {
      this.lobby = null
      this.show('menu')
      this.error = 'The host removed you from the room'
    }
    // During a game only the changes are sent
    const onTap = (tap: Tap) => {
      const find = (id: string) => this.lobby?.players.find((p) => p.id === id)
      const scorer = find(tap.scorerId)
      if (scorer) Object.assign(scorer, { score: tap.score, fastest: tap.fastest })
      if (scorer && tap.tally) scorer.tally = tap.tally
      let emptied = false
      for (const { playerId, slot, color } of tap.changes) {
        // Lets the board see slots empty, even if the same color is put right back
        if (color !== null && emptied) {
          flushSync()
          emptied = false
        }
        const player = find(playerId)
        if (player) player.slots[slot] = color
        emptied ||= color === null
      }
    }

    socket.on('connect', onConnect)
    socket.on('disconnect', onDisconnect)
    socket.on('lobby:update', onUpdate)
    socket.on('colors', onColors)
    socket.on('lobby:kicked', onKicked)
    socket.on('game:tap', onTap)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('lobby:update', onUpdate)
      socket.off('colors', onColors)
      socket.off('lobby:kicked', onKicked)
      socket.off('game:tap', onTap)
    }
  }
}

export const session = new Session()
