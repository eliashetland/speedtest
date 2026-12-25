<!-- Every game on one sheet over the screen, to read about or to pick from. Opened with open() -->
<script lang="ts">
  import X from '@lucide/svelte/icons/x'
  import type { GameType } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'
  import GameCard from './GameCard.svelte'

  interface Props {
    title: string
    selected?: GameType
    /** Given when a game can be picked */
    onpick?: (id: GameType) => void
  }

  let { title, selected, onpick }: Props = $props()

  const ids = Object.keys(gameInfo) as GameType[]
  let dialog: HTMLDialogElement

  export function open() {
    dialog.showModal()
  }

  function pick(id: GameType) {
    dialog.close()
    onpick?.(id)
  }
</script>

<!-- A tap beside the sheet closes it, like the Escape key -->
<dialog bind:this={dialog} aria-label={title} onclick={(e) => e.target === dialog && dialog.close()}>
  <div class="sheet">
    <header>
      <h2>{title}</h2>
      <button type="button" class="close" aria-label="Close" onclick={() => dialog.close()}><X size={22} /></button>
    </header>
    <div class="all">
      {#each ids as id (id)}
        <GameCard {id} selected={selected === id} onpick={onpick && (() => pick(id))} />
      {/each}
    </div>
  </div>
</dialog>

<style>
  dialog {
    width: min(100% - 1rem, 56rem);
    max-width: none;
    max-height: min(100dvh - 2rem, 100%);
    margin: auto;
    border: 1px solid var(--line);
    border-radius: 1.5rem;
    background: var(--surface);
    color: var(--text);
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    background: #000b;
  }

  .sheet {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0 0.75rem 0.75rem;
  }

  /* Stays in reach while the games scroll under it */
  header {
    position: sticky;
    top: 0;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0.75rem 0 0.25rem 0.25rem;
    background: var(--surface);
  }

  h2 {
    font-size: 1.25rem;
  }

  .close {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border: 0;
    border-radius: 50%;
    background: var(--bg);
  }

  .all {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 24rem), 1fr));
    gap: 0.75rem;
  }
</style>
