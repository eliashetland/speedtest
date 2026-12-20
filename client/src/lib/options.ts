// Choices shown in menus
import type { BombMode, BombPhones, Duration, ReflexRounds } from '../../../shared/events.ts'

export const reflexRounds: ReflexRounds[] = [3, 5, 10]

export const bombModes: Record<BombMode, string> = {
  order: 'Random order',
  targeted: 'Targeted',
}

export const bombPhones: Record<BombPhones, string> = { own: 'Own phone', random: 'Random phone' }

export const durations: Duration[] = [15, 30, 60]

export const MAX_TEAMS = 8 // the server's limit too

export const MAX_DUELS = 30 // per player, the server's limit too
