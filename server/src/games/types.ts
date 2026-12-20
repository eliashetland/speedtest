// What every game has to implement. Add a game by writing one of these.
import type { ColorId, Player, StartOptions } from '../../../shared/events.ts'
import type { Room } from '../rooms.ts'
import type { Position } from './board.ts'

export interface Tapped extends Position {
  color: ColorId
  /** The player whose color was tapped, who already got the point */
  owner: Player
  /** How long the color was showing */
  ms: number
}

export interface Game {
  /** An error message if the game can't start with these settings */
  check(options: StartOptions, players: number): string | null
  start(room: Room, options: StartOptions): void
  /** Called after a player tapped a color and its owner got the point */
  tapped(room: Room, tap: Tapped): void
  /** Called when a player leaves mid-game and enough players remain */
  playerLeft(room: Room, leaver: Player): void
}
