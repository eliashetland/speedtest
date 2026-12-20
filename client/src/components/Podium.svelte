<script lang="ts">
  import confetti from 'canvas-confetti'
  import { onMount } from 'svelte'
  import { byRank } from '../lib/rank'
  import ColorBadge from './ColorBadge.svelte'
  import TiebreakPoints from './TiebreakPoints.svelte'
  import type { Color, Player } from '../../../shared/events.ts'

  // A player, or a team standing in for one
  type Entry = Pick<Player, 'id' | 'name' | 'score' | 'color' | 'fastest'> & { tiebreak?: number }

  /** Without `scores` only the order counts, and the bars step down by place */
  let { players, colors, myId, scores = true }: { players: Entry[]; colors: Color[]; myId?: string; scores?: boolean } = $props()

  let ranked = $derived(players.toSorted(byRank))
  // Shown as second, first, third, like a real podium
  let podium = $derived([ranked[1], ranked[0], ranked[2]].filter((p) => p !== undefined))
  // A point counts 2 towards the bar and a tie-breaker point 1, so that the winner of a tie
  // stands taller. In a bigger tie the tie-breaker points count for less, so that nobody's
  // bar passes that of a higher score
  function height(player: Entry) {
    if (!scores) return 4 - place(player)
    const { score, tiebreak = 0 } = player
    const most = Math.max(0, ...players.filter((p) => p.score === score).map((p) => p.tiebreak ?? 0))
    return 2 * score + (most ? (2 * tiebreak) / (most + 1) : 0)
  }
  let max = $derived(Math.max(1, ...ranked.map(height)))

  // Tied players share a place
  const place = (player: Entry) => ranked.findIndex((p) => byRank(p, player) === 0) + 1
  const hex = (player: Entry) => colors.find((c) => c.id === player.color)?.hex

  onMount(() => {
    const winner = ranked[0]
    if (!winner || winner.score === 0) return
    const options = {
      colors: [hex(winner) ?? '#ffffff', '#ffffff', '#ffd54f'],
      disableForReducedMotion: true,
    }
    // Timed to when the winner's bar lands: a big burst, then one from each side
    const timers = [
      setTimeout(() => confetti({ ...options, particleCount: 140, spread: 90, origin: { y: 0.55 } }), 1600),
      setTimeout(() => {
        confetti({ ...options, particleCount: 60, angle: 60, spread: 60, origin: { x: 0, y: 0.7 } })
        confetti({ ...options, particleCount: 60, angle: 120, spread: 60, origin: { x: 1, y: 0.7 } })
      }, 2000),
    ]
    return () => {
      timers.forEach(clearTimeout)
      confetti.reset()
    }
  })
</script>

<ol class="podium" aria-label="Top three">
  {#each podium as player (player.id)}
    <!-- Third place appears first and the winner last -->
    <li style:--delay="{(3 - ranked.indexOf(player) - 1) * 0.5}s">
      <div class="plot">
        {#if scores}
          <strong class="score">{player.score}</strong>
          <TiebreakPoints {player} {players} />
        {/if}
        <div class="bar" style:height="{(height(player) / max) * 80}%" style:background={hex(player)}></div>
      </div>
      <ColorBadge color={colors.find((c) => c.id === player.color)} />
      <span class="place">{place(player)}.</span>
      <span class={["name", player.id === myId && "mine"]}>{player.name}{player.id === myId ? ' (you)' : ''}</span>
      {#if player.fastest !== null}
        <small class="muted">best {(player.fastest / 1000).toFixed(2)}s</small>
      {/if}
    </li>
  {/each}
</ol>

<style>
  .podium {
    display: flex;
    justify-content: center;
    gap: 0.75rem;
    list-style: none;
  }

  li {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    min-width: 0;
    max-width: 7rem;
  }

  .plot {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    width: 100%;
    height: 34dvh;
    gap: 0.5rem;
    border-bottom: 2px solid var(--line);
  }

  .score,
  .place {
    font-family: var(--display);
  }

  .score {
    font-size: 1.5rem;
    animation: fade 0.3s calc(var(--delay) + 0.6s) both;
  }

  .bar {
    width: 100%;
    min-height: 4px;
    border-radius: 4px 4px 0 0;
    animation: grow 0.8s var(--delay) cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  .name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name.mine {
    font-weight: 800;
  }

  @keyframes grow {
    from {
      height: 0;
    }
  }

  @keyframes fade {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar,
    .score {
      animation: none;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    li {
      max-width: 11rem;
    }

    .plot {
      height: 40dvh;
    }
  }
</style>
