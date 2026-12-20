// How many of its color each team gets on the board
import type { Clickables } from '../../../../shared/events.ts'
import { active, type Room } from '../../rooms.ts'

// Teams this far apart in size make the host decide the number
const BIG_GAP = 3

export function clickables(room: Room): Clickables | null {
  const players = active(room)
  const sizes = new Map<string, number>()
  for (const { color } of players) if (color) sizes.set(color, (sizes.get(color) ?? 0) + 1)
  if (sizes.size < 2) return null

  const counts = [...sizes.values()].sort((a, b) => a - b)
  const largest = counts.at(-1)!
  // All teams together must leave at least one empty slot to move into
  const max = Math.floor((players.length * 2 - 1) / sizes.size)
  return {
    suggested: Math.min(largest, max),
    max,
    mustChoose: largest - counts[0]! >= BIG_GAP || largest > max,
    lineup: counts.join('-'),
  }
}
