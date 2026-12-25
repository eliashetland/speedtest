// Your two slots: what they show, and what happens when you tap one.
// A tap shows its effect right away, without waiting for the server.
import confetti from 'canvas-confetti'
import type { ColorId, Player, Slot, SlotIndex } from '../../../../shared/events.ts'
import { socket } from '../../lib/socket'
import { shatter, type Shard } from './shatter'

interface Burst {
  id: number
  color: ColorId | 'mine'
  /** The server has emptied the slot */
  confirmed: boolean
  shards: Shard[]
}

// A little blast under the finger that hit a mine
function explode(x: number, y: number) {
  confetti({
    origin: { x: x / window.innerWidth, y: y / window.innerHeight },
    particleCount: 50,
    spread: 360,
    startVelocity: 22,
    ticks: 45,
    scalar: 0.9,
    shapes: ['circle'],
    colors: ['#ff3b30', '#fb8c00', '#fdd835', '#888'],
    disableForReducedMotion: true,
  })
  navigator.vibrate?.([120, 40, 60])
}

export type Slots = Player['slots']

// Create this while a component is being set up, since it uses effects
export class Taps {
  bursts = $state<[Burst | null, Burst | null]>([null, null])
  #slots: () => Slots
  #burstId = 0
  /** When each slot's color appeared on this screen */
  #shownAt: [number | null, number | null] = [null, null]
  #seen: Slots = [null, null]

  constructor(slots: () => Slots) {
    this.#slots = slots

    $effect(() => {
      for (const slot of [0, 1] as const) {
        const color = this.#slots()[slot]
        if (color === this.#seen[slot]) continue
        this.#seen[slot] = color
        this.#shownAt[slot] = null
        // Start the clock when the browser draws the color, not when the message arrives
        if (color) requestAnimationFrame(() => (this.#shownAt[slot] = performance.now()))
      }
    })

    // A new color in a slot replaces whatever is left of the old one
    $effect(() => {
      for (const slot of [0, 1] as const) {
        const burst = this.bursts[slot]
        if (!burst) continue
        const current = this.#slots()[slot]
        if (!current) burst.confirmed = true
        // The same color coming straight back lets the pieces finish falling
        else if (current !== burst.color) this.bursts[slot] = null
      }
    })
  }

  /** Removes what is left of earlier taps */
  clear() {
    this.bursts = [null, null]
  }

  /** Tapped, but the server's answer has not arrived yet */
  #pending(slot: SlotIndex) {
    const burst = this.bursts[slot]
    return burst && !burst.confirmed && this.#slots()[slot] === burst.color ? burst.color : null
  }

  /** What a slot shows: nothing while its tapped color is waiting for the server */
  visible(slot: SlotIndex) {
    return this.#pending(slot) ? null : this.#slots()[slot]
  }

  /** Points tapped for this color that the server has not confirmed yet */
  unconfirmed(color: ColorId | 'mine') {
    return ([0, 1] as const).filter((slot) => this.#pending(slot) === color).length
  }

  /** Counts my own taps before the server does. It is the server's score again once it answers */
  score(player: Player) {
    return player.score + (player.color ? this.unconfirmed(player.color) : 0)
  }

  /** The same for Solo, where the mine costs points */
  soloScore(player: Player) {
    return Math.max(0, this.score(player) - 2 * this.unconfirmed('mine'))
  }

  press(slot: SlotIndex, event: PointerEvent & { currentTarget: HTMLElement }) {
    const color = this.visible(slot)
    if (!color) {
      // Truly empty, and not just waiting for the answer to my last tap
      if (!this.#slots()[slot]) socket.emit('game:press', slot, null, null)
      return
    }
    // The cracks start under the finger
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * 100
    const y = ((event.clientY - box.top) / box.height) * 100
    this.bursts[slot] = { id: ++this.#burstId, color, confirmed: false, shards: shatter(x, y) }

    const since = this.#shownAt[slot]
    socket.emit('game:press', slot, color, since === null ? null : Math.max(0, event.timeStamp - since))
    if (color !== 'mine') return void navigator.vibrate?.(15)
    explode(event.clientX, event.clientY)
  }
}
