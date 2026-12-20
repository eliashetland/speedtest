<!-- Play-off points beside a score, shown for everyone who shares a score that was played off -->
<script lang="ts">
  import Swords from '@lucide/svelte/icons/swords'
  import type { Player } from '../../../shared/events.ts'

  type Scored = { score: number; tiebreak?: number }

  let { player, players }: { player: Scored; players: (Scored | Player)[] } = $props()

  let playedOff = $derived(players.some((p) => p.score === player.score && (p.tiebreak ?? 0) > 0))
</script>

{#if playedOff}
  <span class="tiebreak" role="img" aria-label="{player.tiebreak ?? 0} tie-breaker points">
    <Swords size="1em" />{player.tiebreak ?? 0}
  </span>
{/if}

<style>
  .tiebreak {
    display: inline-flex;
    align-items: center;
    gap: 0.2em;
    color: #fdd835;
    font-size: 0.875rem;
    font-weight: 700;
    white-space: nowrap;
  }
</style>
