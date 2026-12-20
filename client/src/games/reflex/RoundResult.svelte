<!-- Everyone's time in the round that just ended, fastest first -->
<script lang="ts">
  import type { Reflex } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'

  let { reflex }: { reflex: Reflex } = $props()

  // Fastest first, then those who tapped early or not at all
  const rank = (id: string) => reflex.times[id] ?? Infinity
  let ranked = $derived(session.contestants.toSorted((a, b) => rank(a.id) - rank(b.id)))

  function describe(id: string) {
    const time = reflex.times[id]
    if (time === undefined) return 'No tap'
    return time === null ? 'Too early' : `${(time / 1000).toFixed(3)}s`
  }
</script>

<ol class="players" aria-label="Round result">
  {#each ranked as player (player.id)}
    <li class={['card', player.id === reflex.winnerId && 'winner']}>
      <ColorBadge color={session.colorOf(player.color)} />
      <span class="name">{player.name}{session.isMe(player.id) ? ' (you)' : ''}</span>
      <span>{describe(player.id)}</span>
      <span class="gained">+{reflex.points[player.id] ?? 0}</span>
      <strong class="score">{player.score}</strong>
    </li>
  {/each}
</ol>

<style>
  .players {
    min-height: 0;
    overflow-y: auto;
  }

  .card {
    flex: none;
  }

  .gained {
    color: var(--muted);
  }

  .winner {
    outline: 2px solid #fdd835;
    outline-offset: -2px;
    font-weight: 800;
  }
</style>
