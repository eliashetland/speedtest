// Decides who duels whom, so that every player gets exactly `each` duels
export type Pair = [string, string]

const shuffle = <T>(list: T[]) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j]!, list[i]!]
  }
  return list
}

// Needs players * each to be even, since every duel takes two
export function schedule(ids: string[], each: number): Pair[] {
  const players = shuffle([...ids])
  const n = players.length
  const pairs: Pair[] = []

  if (n % 2 === 0) {
    // Round robin: in every round each player has one duel
    for (let round = 0; round < each; round++) {
      const [first, ...rest] = players
      const shift = round % (n - 1)
      const circle = [first!, ...rest.slice(shift), ...rest.slice(0, shift)]
      for (let i = 0; i < n / 2; i++) pairs.push([circle[i]!, circle[n - 1 - i]!])
    }
  } else {
    // Around a circle: meeting the player d seats away gives everyone two duels
    for (let turn = 0; turn < each / 2; turn++) {
      const d = (turn % ((n - 1) / 2)) + 1
      for (let i = 0; i < n; i++) pairs.push([players[i]!, players[(i + d) % n]!])
    }
  }
  return order(shuffle(pairs))
}

// Puts whoever has rested the longest up next, so nobody waits for long
function order(pairs: Pair[]): Pair[] {
  const last = new Map<string, number>()
  const result: Pair[] = []
  while (pairs.length) {
    const busy = ([a, b]: Pair) => {
      const [x, y] = [last.get(a) ?? -1, last.get(b) ?? -1]
      return Math.max(x, y) * 1000 + Math.min(x, y)
    }
    let best = 0
    for (let i = 1; i < pairs.length; i++) if (busy(pairs[i]!) < busy(pairs[best]!)) best = i
    const [pair] = pairs.splice(best, 1)
    for (const id of pair!) last.set(id, result.length)
    result.push(pair!)
  }
  return result
}
