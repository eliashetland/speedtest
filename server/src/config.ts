// Settings you may want to tweak
import type { Color, Duration, GameType } from '../../shared/events.ts'

export const MIN_PLAYERS = 2
export const GAME_TYPES: GameType[] = ['chaos', 'duel', 'last-standing', 'bomb', 'reflex']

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
