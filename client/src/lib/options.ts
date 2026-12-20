// Choices shown in menus
import type { BombMode, Duration, ReflexRounds } from '../../../shared/events.ts'

export const reflexRounds: ReflexRounds[] = [3, 5, 10]

export const bombModes: Record<BombMode, { name: string; summary: string }> = {
  order: { name: 'Random order', summary: 'Tap the bomb, and it goes to the next player in a shuffled order.' },
  targeted: { name: 'Targeted', summary: 'You choose who gets it, by tapping their color.' },
}

export const durations: Duration[] = [15, 30, 60]

export const MAX_TEAMS = 8 // the server's limit too

export const MAX_DUELS = 30 // per player, the server's limit too
