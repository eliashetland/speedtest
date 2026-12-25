// Choices shown in menus
import type { BombMode, Duration, Lives, ReflexRounds, WantedGoal, WantedLevel, WantedMode } from '../../../shared/events.ts'

export const bombLives: Lives[] = [1, 3, 5]

export const reflexRounds: ReflexRounds[] = [3, 5, 10]

export const bombModes: Record<BombMode, string> = {
  order: 'Random order',
  targeted: 'Targeted',
}

export const wantedModes: Record<WantedMode, string> = {
  race: 'Own phone',
  turns: 'All phones',
}

export const wantedLevels: Record<WantedLevel, string> = {
  easy: 'Easy',
  hard: 'Hard',
}

export const wantedGoals: Record<WantedGoal, string> = {
  points: 'Points',
  time: 'Time',
}

export const durations: Duration[] = [15, 30, 60]

export const MAX_TEAMS = 8 // the server's limit too

export const MAX_MINES = 20 // the server's limit too

export const MAX_WANTED_ROUNDS = 20 // the server's limit too

export const MAX_DUELS = 30 // per player, the server's limit too
