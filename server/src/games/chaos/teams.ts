// Who is on which team. Teams have to be even in size, and their size sets how many of each
// color there are
import { active, teamsOn, type Room } from '../../rooms.ts'

/** How many players each team has */
const members = (room: Room) => room.teamColors.map((_, team) => active(room).filter((p) => p.team === team).length)

// Puts everyone on a team and gives them its color. A newcomer goes to the smallest team,
// and brings their color with them if the team has none
export function arrangeTeams(room: Room) {
  for (const player of room.players.values()) {
    if (!teamsOn(room) || !player.playing) {
      player.team = null
      continue
    }
    if (player.team === null || player.team >= room.teamColors.length) {
      const sizes = members(room)
      player.team = sizes.indexOf(Math.min(...sizes))
      if (player.color && !room.teamColors.includes(player.color)) room.teamColors[player.team] ??= player.color
    }
    player.color = room.teamColors[player.team] ?? null
  }
}

/** How many players each color has, smallest first */
function sizes(room: Room) {
  const count = new Map<string, number>()
  for (const { color } of active(room)) if (color) count.set(color, (count.get(color) ?? 0) + 1)
  return [...count.values()].sort((a, b) => a - b)
}

/** No team may have more than one player more than another */
export function unevenTeams(room: Room) {
  const counts = members(room)
  return Math.max(...counts) - Math.min(...counts) > 1
}

export const emptyTeam = (room: Room) => members(room).includes(0)

/** As many as the biggest team has players, so that there is one for each of them */
export function colorsPerTeam(room: Room) {
  const counts = sizes(room)
  // All teams together must leave at least one empty slot to move into. Even teams always
  // do, but players leaving in the middle of a game can make them uneven
  return Math.min(counts.at(-1)!, Math.floor((active(room).length * 2 - 1) / counts.length))
}
