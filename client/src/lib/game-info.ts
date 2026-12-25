// How each game is shown in the lobby: its name, icon and rules
import BombIcon from '@lucide/svelte/icons/bomb'
import Search from '@lucide/svelte/icons/search'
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
      'Colors jump between the phones. Tap yours to score.',
      'Tap someone else’s and they get the point.',
      'Most points when time is up wins.',
    ],
  },
  duel: {
    name: 'Duel',
    icon: Swords,
    rules: [
      'Two players at a time. Both colors show up on one phone.',
      'Whoever’s color is tapped first gets the point.',
      'Most points wins.',
      'Ties for the top three are played off.',
    ],
  },
  'last-standing': {
    name: 'Last Man Standing',
    icon: Trophy,
    rules: [
      'All colors appear at once. Tap yours, fast!',
      'The last color left is out.',
      'Survive every round to win.',
    ],
  },
  bomb: {
    name: 'Bomb',
    icon: BombIcon,
    rules: [
      'Got the bomb? Pass it on before it blows, or lose a life.',
      'Random order: tap the bomb. Targeted: tap who gets it, but not the bomb button. Tapping too early locks you for a second.',
      'No lives left and you’re out. Last one standing wins.',
    ],
  },
  reflex: {
    name: 'Reflex',
    icon: Timer,
    rules: [
      'Wait for green, then tap. The faster you are, the more points.',
      'Tap too early and you get nothing.',
      'Most points wins.',
    ],
  },
  solo: {
    name: 'Solo',
    icon: User,
    rules: [
      'One player at a time. Chase your color across the phones.',
      'Color +1, empty space −1, bomb −2.',
      'Highest score wins.',
    ],
  },
  wanted: {
    name: 'Wanted',
    icon: Search,
    rules: [
      'Find the wanted icon in the moving crowd. There is only one.',
      'On hard the crowd is thicker, overlaps and wanders.',
      'Search on your own phone, or take turns with all phones as one big board.',
      'Points: find as many as you can. Each find +1, a wrong tap −1.',
      'Time: the fastest to find it scores most.',
    ],
  },
}
