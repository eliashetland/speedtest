// The icon in front of each game option, the same for the host and for the others
import BombIcon from '@lucide/svelte/icons/bomb'
import Clock from '@lucide/svelte/icons/clock'
import Repeat from '@lucide/svelte/icons/repeat'
import Send from '@lucide/svelte/icons/send'
import Smartphone from '@lucide/svelte/icons/smartphone'
import Swords from '@lucide/svelte/icons/swords'
import Timer from '@lucide/svelte/icons/timer'
import Users from '@lucide/svelte/icons/users'

export const optionIcons = {
  teams: Users,
  length: Timer,
  turn: Clock,
  mines: BombIcon,
  duels: Swords,
  rounds: Repeat,
  passing: Send,
  phones: Smartphone,
}
