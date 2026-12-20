// The app's state, and everything it can ask the server to do
import { flushSync } from 'svelte'
import type { BombMode, ColorId, Duration, GameType, Lobby, ReflexRounds, Result, Tap } from '../../../shared/events.ts'
import { goFullscreen } from './fullscreen'
import { MAX_DUELS } from './options'
import { roomFromLink } from './room-link'
import { socket } from './socket'

// Set when the page was opened from a room's QR code
const linked = roomFromLink(location.href)
// Drop the room from the address, so a reload starts fresh
if (linked) history.replaceState(null, '', location.pathname)

class Session {
  // Before being in a room
  mode = $state<'menu' | 'create' | 'join'>(linked ? 'join' : 'menu')
  name = $state('')
  code = $state(linked)
  /** Joining has two steps: first the room code, then your name */
  hasCode = $state(linked !== '')
  gameType = $state<GameType>('chaos')

  // In a room
  lobby = $state<Lobby | null>(null)
  timeLeft = $state(0)
  error = $state('')
  connected = $state(socket.connected)

  // Host settings, kept between games
  duration = $state<Duration>(15)
  rounds = $state<ReflexRounds>(5)
  /** Solo only */
  mines = $state(false)
  /** The host's colors per team, for the team sizes it was chosen for */
  teamChoice = $state<{ lineup: string; value: number } | null>(null)

  perTeam = $derived.by(() => {
    const clickables = this.lobby?.clickables
    if (!clickables || this.teamChoice?.lineup !== clickables.lineup) return null
    return Math.min(this.teamChoice.value, clickables.max)
  })
  needsTeamChoice = $derived(Boolean(this.lobby?.clickables?.mustChoose) && this.perTeam === null)
  bombMode = $state<BombMode>('order')
  /** Unset means everyone meets every opponent twice */
  chosenDuels = $state<number | null>(null)

  me = $derived(this.lobby?.players.find((p) => p.id === socket.id))
  isHost = $derived(this.lobby?.hostId === socket.id)
  /** The players taking part, which leaves out a host who only manages */
  contestants = $derived(this.lobby?.players.filter((p) => p.playing) ?? [])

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
    if (mode === 'menu') {
      this.code = ''
      this.hasCode = false
    }
    this.error = ''
  }

  enterCode(code = this.code) {
    this.code = code
    this.hasCode = true
    this.error = ''
  }

  back() {
    if (this.mode === 'join' && this.hasCode) {
      this.hasCode = false
      this.error = ''
    } else {
      this.show('menu')
    }
  }

  create() {
    this.error = ''
    socket.emit('lobby:create', this.name, this.gameType, (result) => {
      if (result.ok) this.code = result.code
      else this.error = result.error
    })
  }

  join(previousColor?: ColorId | null) {
    this.error = ''
    socket.emit('lobby:join', this.name, this.code, (result) => {
      if (!result.ok) {
        // A first attempt goes back to the code step, a failed rejoin to the start screen
        const rejoining = this.lobby !== null
        this.lobby = null
        if (rejoining) this.show('menu')
        else this.hasCode = false
        this.error = result.error
      } else if (previousColor) {
        this.pickColor(previousColor)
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

  pickColor(color: ColorId) {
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
    socket.emit('game:start', { duration: this.duration, duels: this.duels, bombMode: this.bombMode, rounds: this.rounds, perTeam: this.perTeam, mines: this.mines }, this.reply)
  }

  end() {
    this.error = ''
    socket.emit('game:end', this.reply)
  }

  /** Starts listening to the server. Returns a function that stops again */
  listen() {
    const onConnect = () => {
      this.connected = true
      // The server forgets us on disconnect, so rejoin after a reconnect
      if (this.lobby) {
        this.code = this.lobby.code
        this.join(this.me?.color)
      }
    }
    const onDisconnect = () => (this.connected = false)
    const onUpdate = (next: Lobby) => {
      this.lobby = next
      this.timeLeft = next.timeLeft
    }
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
    socket.on('lobby:kicked', onKicked)
    socket.on('game:tap', onTap)

    return () => {
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('lobby:update', onUpdate)
      socket.off('lobby:kicked', onKicked)
      socket.off('game:tap', onTap)
    }
  }
}

export const session = new Session()
