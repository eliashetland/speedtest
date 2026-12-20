<!-- The live ranking that a managing host sees -->
<script lang="ts">
  import Zap from '@lucide/svelte/icons/zap'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
</script>

<ol class="players">
  {#each session.contestants.toSorted((a, b) => b.score - a.score) as player (player.id)}
    <li class="card">
      <ColorBadge color={session.colorOf(player.color)} />
      <span class="name">{player.name}</span>
      {#if player.fastest !== null}
        <small class="muted"><Zap size={12} /> {(player.fastest / 1000).toFixed(2)}s</small>
      {/if}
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
</style>
