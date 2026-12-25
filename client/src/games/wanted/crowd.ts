// The moving crowd of Wanted. It follows from the seed alone, so every phone gets the same one.
// Lengths across are in phone widths, and down in parts of the field's height.
import type { ColorId } from '../../../../shared/events.ts'

export interface Walker {
  color: ColorId
  x: number
  y: number
  /** Per second */
  vx: number
  vy: number
  /** Which lies on top */
  z: number
  /** Hard: swings on top of the straight line, sideways and down, which make the way it goes
      hard to follow */
  swings?: { x: Swing[]; y: Swing[] }
}

interface Swing {
  reach: number
  speed: number
  phase: number
}

/** How far outside the field an icon goes before it comes in on the other side */
const MARGIN = 0.12
const LANES = 8

// Mulberry32, a small random number generator that can be seeded
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Two swings of different speeds, so the movement doesn't visibly repeat */
const swings = (random: () => number, reach: number): Swing[] =>
  [1, 2.3].map((pace) => ({ reach: reach * (0.5 + random()), speed: pace * (0.8 + random() * 1.4), phase: random() * 2 * Math.PI }))

/** `phones` is how many screens wide the field is. The first one is the only `target` */
export function makeCrowd(seed: number, target: ColorId, colors: ColorId[], phones: number, perPhone: number, hard: boolean): Walker[] {
  const random = seeded(seed)
  const others = colors.filter((c) => c !== target)
  const count = perPhone * phones
  const period = phones + 2 * MARGIN
  // Either rows marching past each other, or everyone drifting their own way
  const rows = !hard && random() < 0.4
  const speeds = Array.from({ length: LANES }, (_, lane) => (lane % 2 ? -1 : 1) * (0.1 + random() * 0.2))
  // The target gets a random spot among the others
  const spot = Math.floor(random() * count)

  return Array.from({ length: count }, (_, i) => {
    const color = i === 0 ? target : others[Math.floor(random() * others.length)]!
    // The target is never near the bottom of the pile, or it could stay covered
    const z = Math.floor(hard && i === 0 ? count * (0.5 + random() * 0.3) : random() * count)
    if (rows) {
      const place = (i + spot) % count
      const lane = place % LANES
      const inLane = Math.ceil(count / LANES)
      return { color, z, x: (Math.floor(place / LANES) / inLane) * period, y: lane / (LANES - 1), vx: speeds[lane]!, vy: 0 }
    }
    const sign = () => (random() < 0.5 ? -1 : 1)
    const walker: Walker = { color, z, x: random() * period, y: random() * 2, vx: sign() * (0.07 + random() * 0.22), vy: sign() * (0.03 + random() * 0.15) }
    if (hard) walker.swings = { x: swings(random, 0.09), y: swings(random, 0.07) }
    return walker
  })
}

const mod = (n: number, m: number) => ((n % m) + m) % m

/** Where one is after `t` seconds. It wraps around sideways and bounces up and down */
export function positionAt(walker: Walker, t: number, phones: number) {
  const swing = (list: Swing[] = []) => list.reduce((sum, s) => sum + s.reach * Math.sin(s.speed * t + s.phase), 0)
  const x = mod(walker.x + walker.vx * t + swing(walker.swings?.x) + MARGIN, phones + 2 * MARGIN) - MARGIN
  const y = mod(walker.y + walker.vy * t + swing(walker.swings?.y), 2)
  return { x, y: y > 1 ? 2 - y : y }
}
