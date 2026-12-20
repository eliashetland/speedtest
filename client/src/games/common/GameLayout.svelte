<!-- The full screen frame around a game: a top bar, then the game itself -->
<script lang="ts">
  import X from '@lucide/svelte/icons/x'
  import type { Snippet } from 'svelte'
  import LeaveButton from '../../components/LeaveButton.svelte'
  import { session } from '../../lib/session.svelte'

  let { header, children }: { header: Snippet; children: Snippet } = $props()
</script>

<div class="game">
  <header>
    {#if session.isHost}
      <LeaveButton />
    {/if}
    {@render header()}
    {#if session.isHost}
      <button class="end" aria-label="End game" onclick={() => session.end()}><X size={20} /></button>
    {/if}
  </header>
  {@render children()}
</div>

<style>
  .game {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: max(0.75rem, env(safe-area-inset-top)) 0.75rem max(0.75rem, env(safe-area-inset-bottom));
    background: var(--bg);
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }

  /* The countdown or duel number, which the game puts in the top bar */
  header :global(.time) {
    min-width: 2.2em;
    font-family: var(--display);
    font-size: 1.75rem;
  }

  .end {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    margin-left: auto;
    border: 0;
    border-radius: 50%;
    background: var(--surface);
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    header :global(button .lucide) {
      width: 1.75rem;
      height: 1.75rem;
    }
  }
</style>
