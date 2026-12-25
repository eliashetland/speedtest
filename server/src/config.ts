// Settings you may want to tweak
import type { BombMode, Color, Duration, GameType, Lives, WantedGoal, WantedLevel, WantedMode } from '../../shared/events.ts'

/** How long each step before a game is on screen */
export const INTRO_MS = { rules: 6000, countdown: 3000 }

export const MAX_TEAMS = 8

export const MIN_PLAYERS: Record<GameType, number> = {
  chaos: 2,
  duel: 2,
  'last-standing': 2,
  bomb: 2,
  reflex: 2,
  solo: 1,
  wanted: 1,
}
export const DURATIONS: Duration[] = [15, 30, 60] // seconds, for Chaos and Solo

/** In Solo, the most bombs the host can ask for */
export const MAX_MINES = 20

export const BOMB_MODES: BombMode[] = ['order', 'targeted']
export const GAME_TYPES: GameType[] = ['chaos', 'duel', 'last-standing', 'bomb', 'reflex', 'solo', 'wanted']
export const WANTED_LEVELS: WantedLevel[] = ['easy', 'hard']
/** In Wanted on all phones, the most rounds the host can ask for */
export const MAX_WANTED_ROUNDS = 20
export const WANTED_GOALS: WantedGoal[] = ['points', 'time']
export const WANTED_MODES: WantedMode[] = ['turns', 'race']

// One color per player, so this list also sets the maximum lobby size
export const COLORS: Color[] = [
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
export const BOMB_LIVES: Lives[] = [1, 3, 5]
