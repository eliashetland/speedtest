// The icon in front of each game option, the same for the host and for the others
import BombIcon from '@lucide/svelte/icons/bomb'
import Clock from '@lucide/svelte/icons/clock'
import EyeOff from '@lucide/svelte/icons/eye-off'
import Palette from '@lucide/svelte/icons/palette'
import Heart from '@lucide/svelte/icons/heart'
import Repeat from '@lucide/svelte/icons/repeat'
import Send from '@lucide/svelte/icons/send'
import Swords from '@lucide/svelte/icons/swords'
import Timer from '@lucide/svelte/icons/timer'
import Users from '@lucide/svelte/icons/users'

export const optionIcons = {
  teams: Users,
  length: Timer,
  turn: Clock,
  mines: BombIcon,
  duels: Swords,
  color: Palette,
  secret: EyeOff,
  rounds: Repeat,
  passing: Send,
  lives: Heart,
}
