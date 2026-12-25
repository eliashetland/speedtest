import type { GameType } from '../../../shared/events.ts'
import { bomb } from './bomb/bomb.ts'
import { wanted } from './wanted/wanted.ts'
import { chaos } from './chaos/chaos.ts'
import { duel } from './duel/duel.ts'
import { lastStanding } from './last-standing/last-standing.ts'
import { reflex } from './reflex/reflex.ts'
import { solo } from './solo/solo.ts'
import type { Game } from './types.ts'

export const games: Record<GameType, Game> = { chaos, duel, 'last-standing': lastStanding, bomb, reflex, solo, wanted }
