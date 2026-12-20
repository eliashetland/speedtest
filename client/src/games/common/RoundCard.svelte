<script lang="ts">
  import type { Lobby, Survival } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'

  let { lobby, survival }: { lobby: Lobby; survival: Survival } = $props()

  let out = $derived(lobby.players.find((p) => p.id === survival.outId))
</script>

<div class="round" role="status">
  {#if survival.stage === 'out' && out}
    <ColorBadge color={session.colorOf(out.color)} />
    <strong>{session.isMe(out.id) ? "You're" : `${out.name} is`} out!</strong>
  {:else}
    <strong>Round {survival.round}</strong>
    <span>{survival.aliveIds.length} left</span>
  {/if}
</div>

<style>
  .round {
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
</style>
