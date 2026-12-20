// How long things take to slide in and out. Not at all for those who have asked for less motion
import { prefersReducedMotion } from 'svelte/motion'

export const slideMs = () => (prefersReducedMotion.current ? 0 : 250)

/** A row in a list sliding off to the left while the rows below close the gap */
export function swipeAway(row: Element, { gap = 0 } = {}) {
  const height = row.getBoundingClientRect().height
  return {
    duration: slideMs(),
    // t goes from 1 to 0, and u the other way
    css: (t: number, u: number) =>
      `height: ${t * height}px; min-height: 0; margin-bottom: ${-u * gap}px; overflow: hidden; opacity: ${t}; translate: ${-u * 100}% 0;`,
  }
}
