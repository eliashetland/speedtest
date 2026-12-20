// The order of the players: by score, and on the same score by how the play-offs went
import type { Player } from '../../../shared/events.ts'

type Ranked = Pick<Player, 'score'> & { tiebreak?: number }

export const byRank = (a: Ranked, b: Ranked) => b.score - a.score || (b.tiebreak ?? 0) - (a.tiebreak ?? 0)

export const playoffTitle = (place: number) => `Tie-breaker for ${['1st', '2nd', '3rd'][place - 1]} place`
