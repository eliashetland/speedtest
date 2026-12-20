// How each game is shown in the lobby: its name, icon and rules
import BombIcon from '@lucide/svelte/icons/bomb'
import Shuffle from '@lucide/svelte/icons/shuffle'
import Swords from '@lucide/svelte/icons/swords'
import Timer from '@lucide/svelte/icons/timer'
import Trophy from '@lucide/svelte/icons/trophy'
import User from '@lucide/svelte/icons/user'
import type { GameType } from '../../../shared/events.ts'

// A Record, so the type-check fails if a game type is missing
export const gameInfo: Record<GameType, { name: string; icon: typeof User; rules: string[] }> = {
  chaos: {
    name: 'Chaos',
    icon: Shuffle,
    rules: [
      'Tap your own color: 1 point. Tap another’s and they get it.',
      'Most points when time is up wins.',
    ],
  },
  duel: {
    name: 'Duel',
    icon: Swords,
    rules: [
      'Two players, both colors on one phone.',
      'Tap yours first to win the point.',
    ],
  },
  'last-standing': {
    name: 'Last Man Standing',
    icon: Trophy,
    rules: [
      'Tap your color. The last one left is out.',
      'Last player standing wins.',
    ],
  },
  bomb: {
    name: 'Bomb',
    icon: BombIcon,
    rules: [
      'Pass the bomb on. Holding it when it blows puts you out.',
      'Random order: tap the bomb.',
      'Targeted: tap a player’s color.',
    ],
  },
  reflex: {
    name: 'Reflex',
    icon: Timer,
    rules: [
      'Tap as fast as you can when the screen turns green.',
      'Too early and you miss the round.',
    ],
  },
  solo: {
    name: 'Solo',
    icon: User,
    rules: [
      'Take turns. Your color jumps between the phones.',
      'Color +1, empty space −1, mine −2.',
    ],
  },
}
