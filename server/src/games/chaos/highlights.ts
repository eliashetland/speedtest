// Picks out moments worth showing to a managing host
import type { Highlight, Player } from '../../../../shared/events.ts'
import { active, type Room } from '../../rooms.ts'

const STREAK_STEP = 10
const COMEBACK_POINTS = 5

export interface ChaosState {
  streak: { id: string; count: number }
  /** The last player to take the sole lead */
  leader: string
  /** The furthest each player has trailed the leader */
  behind: Map<string, number>
}

export const newChaosState = (): ChaosState => ({ streak: { id: '', count: 0 }, leader: '', behind: new Map() })

// Updates the stats after a point and returns the most notable thing about it, if any
export function highlight(room: Room, scorer: Player): Highlight | undefined {
  const stats = room.chaos
  const playerId = scorer.id
  stats.streak = { id: playerId, count: stats.streak.id === playerId ? stats.streak.count + 1 : 1 }

  const players = active(room)
  const top = Math.max(...players.map((p) => p.score))
  for (const p of players) stats.behind.set(p.id, Math.max(stats.behind.get(p.id) ?? 0, top - p.score))
  const bestOther = Math.max(...players.filter((p) => p !== scorer).map((p) => p.score))
  // One point past a tie means this tap is what took the sole lead
  const tookLead = scorer.score === bestOther + 1
  // Retaking the lead after a tie is not news
  const newLeader = tookLead && stats.leader !== playerId
  if (tookLead) stats.leader = playerId

  if (tookLead && (stats.behind.get(playerId) ?? 0) >= COMEBACK_POINTS) {
    stats.behind.set(playerId, 0)
    return { kind: 'comeback', playerId }
  }
  const { count } = stats.streak
  if (count % STREAK_STEP === 0) return { kind: 'streak', playerId, count }
  if (newLeader) return { kind: 'lead', playerId }
}
