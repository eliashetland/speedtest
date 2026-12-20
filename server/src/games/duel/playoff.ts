// Extra duels so that a game never ends with a draw for first, second or third place.
// Tied players are paired off, then the winners play each other for the higher places and
// the losers for the lower ones, until everyone has a place of their own. So four tied
// players play two semifinals, a match for third place and a final.
import type { Pair } from './schedule.ts'

const PLACES = 3 // the places that must not be shared

/** Players who still share a position. `start` is the best place among them, counted from 0 */
interface Group {
  ids: string[]
  start: number
}

export interface Playoff {
  /** Still to be sorted out, the next one first */
  groups: Group[]
  /** The group being played */
  round: { start: number; pairs: Pair[]; winners: string[]; losers: string[] } | null
}

const shuffle = <T>(items: T[]) =>
  items
    .map((item) => ({ item, key: Math.random() }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.item)

// The players on the same score, where that leaves a top place shared. The lower places
// come first, so that the last duel is for the win
export function newPlayoff(players: { id: string; score: number }[]): Playoff {
  const sorted = players.toSorted((a, b) => b.score - a.score)
  const groups: Group[] = []
  sorted.forEach(({ id, score }, i) => {
    if (i && sorted[i - 1]!.score === score) groups.at(-1)!.ids.push(id)
    else groups.push({ ids: [id], start: i })
  })
  return { groups: groups.filter((g) => g.ids.length > 1 && g.start < PLACES).reverse(), round: null }
}

/** The next duel and the place it is for, or null when every top place is settled.
    `settle` is told about each player who now has a place of their own */
export function nextPlayoffDuel(playoff: Playoff, settle: (id: string, place: number) => void) {
  while (true) {
    const { round } = playoff
    if (round) {
      const pair = round.pairs.shift()
      if (pair) return { pair, place: round.start + 1 }
      const below = { ids: round.losers, start: round.start + round.winners.length }
      playoff.groups.unshift(below, { ids: round.winners, start: round.start })
      playoff.round = null
    }

    const group = playoff.groups.shift()
    if (!group) return null
    // Below the places that matter, they can go on sharing
    if (group.start >= PLACES) continue
    if (group.ids.length === 1) {
      settle(group.ids[0]!, group.start)
      continue
    }
    const ids = shuffle(group.ids)
    const pairs: Pair[] = []
    for (let i = 0; i + 1 < ids.length; i += 2) pairs.push([ids[i]!, ids[i + 1]!])
    // With an odd number, one goes on with the winners without playing
    playoff.round = { start: group.start, pairs, winners: ids.length % 2 ? [ids.at(-1)!] : [], losers: [] }
  }
}

export function recordPlayoffWin(playoff: Playoff, winner: string, loser: string) {
  playoff.round!.winners.push(winner)
  playoff.round!.losers.push(loser)
}
