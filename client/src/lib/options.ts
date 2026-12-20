// Choices shown in menus
import type { Duration, GameType } from '../../../shared/events.ts'

// A Record, so the type-check fails if a game type has no label
export const gameTypes: Record<GameType, string> = { chaos: 'Chaos', duel: 'Duel', 'last-standing': 'Last Man Standing' }

export const durations: Duration[] = [15, 30, 60]

export const MAX_DUELS = 30 // per player, the server's limit too
