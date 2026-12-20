// With teams on, everyone who picked the same color is one team
import type { Color, ColorId, Player } from '../../../shared/events.ts'

export interface Team {
  color: Color
  members: Player[]
  score: number
}

/** `extra` is for points that are tapped but not yet confirmed by the server */
export function teamsOf(players: Player[], colors: Color[], extra: (color: ColorId) => number = () => 0): Team[] {
  return colors
    .map((color) => {
      const members = players.filter((p) => p.color === color.id)
      return { color, members, score: members.reduce((sum, p) => sum + p.score, extra(color.id)) }
    })
    .filter((team) => team.members.length > 0)
}
