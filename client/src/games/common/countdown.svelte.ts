// Seconds left, counted down from the server's remaining time so phone clocks don't matter
import { session } from '../../lib/session.svelte'

// Create this while a component is being set up, since it uses effects
export class Countdown {
  #now = $state(performance.now())
  // A new update from the server starts the count again, even with the same time left
  #deadline = $derived.by(() => (session.lobby, performance.now() + session.timeLeft))
  seconds = $derived(Math.max(0, Math.ceil((this.#deadline - this.#now) / 1000)))

  constructor() {
    $effect(() => {
      const interval = setInterval(() => (this.#now = performance.now()), 100)
      return () => clearInterval(interval)
    })
  }
}
