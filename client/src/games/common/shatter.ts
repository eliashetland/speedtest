// Splits a rectangle into jagged pieces cracking out from the point of impact.
// All coordinates are percentages of the rectangle.
type Point = [number, number]

export interface Shard {
  clip: string
  origin: string
  x: number
  y: number
  turn: number
  shade: number
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

// A point on the outline, going clockwise from the top left, one unit per side
function outline(t: number): Point {
  const along = (t % 1) * 100
  return ([[along, 0], [100, along], [100 - along, 100], [0, 100 - along]] as Point[])[Math.floor(t)]!
}

export function shatter(px: number, py: number): Shard[] {
  // Every corner, so the whole rectangle is covered, plus uneven points along each side
  const edge = [0, 1, 2, 3]
    .flatMap((side) => [side, side + random(0.15, 0.45), side + random(0.55, 0.85)])
    .map(outline)
  // Where each crack is crossed by the ring around the impact
  const ring = edge.map(([x, y]): Point => {
    const reach = random(0.25, 0.6)
    return [px + (x - px) * reach, py + (y - py) * reach]
  })

  const shard = (points: Point[]): Shard => {
    const cx = points.reduce((sum, p) => sum + p[0], 0) / points.length
    const cy = points.reduce((sum, p) => sum + p[1], 0) / points.length
    return {
      clip: `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})`,
      origin: `${cx}% ${cy}%`,
      x: (cx - px) * random(0.4, 0.9),
      y: (cy - py) * random(0.4, 0.9) + random(5, 30), // pieces also fall
      turn: random(-50, 50),
      shade: random(0.75, 1.3),
    }
  }

  return edge.flatMap((a, i) => {
    const next = (i + 1) % edge.length
    return [shard([[px, py], ring[i]!, ring[next]!]), shard([ring[i]!, a, edge[next]!, ring[next]!])]
  })
}
