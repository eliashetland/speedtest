<script lang="ts">
  import type { Color, Player } from '../../shared/events.ts'

  let { players, colors, myId }: { players: Player[]; colors: Color[]; myId?: string } = $props()

  let ranked = $derived(players.toSorted((a, b) => b.score - a.score))
  // Shown as second, first, third, like a real podium
  let podium = $derived([ranked[1], ranked[0], ranked[2]].filter((p) => p !== undefined))
  let max = $derived(Math.max(1, ...ranked.map((p) => p.score)))

  // Tied players share a place
  const place = (player: Player) => ranked.findIndex((p) => p.score === player.score) + 1
  const hex = (player: Player) => colors.find((c) => c.id === player.color)?.hex
</script>

<ol class="podium" aria-label="Top three">
  {#each podium as player (player.id)}
    <!-- Third place appears first and the winner last -->
    <li style:--delay="{(3 - ranked.indexOf(player) - 1) * 0.5}s">
      <div class="plot">
        <strong class="score">{player.score}</strong>
        <div class="bar" style:height="{(player.score / max) * 80}%" style:background={hex(player)}></div>
      </div>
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
    padding: 0.1rem 0.6rem;
    border-radius: 1rem;
    background: #fff;
    color: var(--bg);
    font-weight: 700;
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
</style>
