<script lang="ts">
  import type { Lobby, Survival } from '../../../../shared/events.ts'
  import Lives from '../bomb/Lives.svelte'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'

  let { lobby, survival }: { lobby: Lobby; survival: Survival } = $props()

  let out = $derived(lobby.players.find((p) => p.id === survival.outId))
  // Bomb: blown up, but with lives to spare
  let stillIn = $derived(survival.aliveIds.includes(survival.outId ?? ''))
</script>

<div class="round" role="status">
  {#if survival.stage === 'out' && out}
    <ColorBadge color={session.colorOf(out.color)} />
    {#if stillIn}
      <strong>{session.isMe(out.id) ? 'You' : out.name} lost a life!</strong>
    {:else}
      <strong>{session.isMe(out.id) ? "You're" : `${out.name} is`} out!</strong>
    {/if}
    {#if lobby.bomb}<Lives left={lobby.bomb.lives[out.id] ?? 0} of={lobby.bomb.maxLives} />{/if}
  {:else}
    <strong>Round {survival.round}</strong>
    <!-- Bomb leaves this out: with lives, it doesn't say how many rounds remain -->
    {#if !lobby.bomb}<span>{survival.aliveIds.length} left</span>{/if}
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
