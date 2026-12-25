<script lang="ts">
  import type { Color, Duel, Player } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { playoffTitle } from '../../lib/rank'

  let { duel, players, colors }: { duel: Duel; players: Player[]; colors: Color[] } = $props()

  const find = (id: string | null) => players.find((p) => p.id === id)
  const colorOf = (id: string) => colors.find((c) => c.id === find(id)?.color)
</script>

<div class="card-duel" role="status">
  {#if duel.place}<small class="playoff">{playoffTitle(duel.place)}</small>{/if}
  {#if duel.stage === 'won'}
    <strong>{find(duel.winnerId)?.name} wins!</strong>
    {#if duel.winnerMs !== null}
      <span>{(duel.winnerMs / 1000).toFixed(2)}s</span>
    {/if}
  {:else if duel.secret}
    <strong>Who's up?</strong>
  {:else}
    {#each duel.playerIds as id, i (id)}
      {#if i === 1}<small>VS</small>{/if}
      <span class="duelist"><ColorBadge color={colorOf(id)} /> {find(id)?.name}</span>
    {/each}
  {/if}
</div>

<style>
  .card-duel {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: 1.5rem 1rem;
    border-radius: 1.5rem;
    background: var(--surface);
    font-family: var(--display);
    font-size: 1.25rem;
    text-align: center;
  }

  .playoff {
    color: #fdd835;
  }

  .duelist {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }
</style>
