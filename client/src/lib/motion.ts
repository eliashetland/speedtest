// How long things take to slide in and out. Not at all for those who have asked for less motion
import { prefersReducedMotion } from 'svelte/motion'

export const slideMs = () => (prefersReducedMotion.current ? 0 : 250)

/** Moves a whole row width out to the left, fading as it goes */
export function swipeAway(_: Element) {
  // t goes from 1 to 0, and u the other way
  return { duration: slideMs(), css: (t: number, u: number) => `translate: ${-u * 100}% 0; opacity: ${t};` }
}
