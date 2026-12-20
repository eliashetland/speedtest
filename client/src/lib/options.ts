// Choices shown in menus
import type { BombMode, Duration, GameType, ReflexRounds } from '../../../shared/events.ts'

// A Record, so the type-check fails if a game type has no label
export const gameTypes: Record<GameType, string> = { chaos: 'Chaos', duel: 'Duel', 'last-standing': 'Last Man Standing', bomb: 'Bomb', reflex: 'Reflex', solo: 'Solo' }

export const reflexRounds: ReflexRounds[] = [3, 5, 10]

export const bombModes: Record<BombMode, string> = { order: 'Random order', targeted: 'Targeted' }

export const durations: Duration[] = [15, 30, 60]

export const MAX_DUELS = 30 // per player, the server's limit too
