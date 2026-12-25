<!-- A game's picture, name and description. A button when it can be picked -->
<script lang="ts">
  import type { Snippet } from 'svelte'
  import type { GameType } from '../../../shared/events.ts'
  import { gameInfo } from '../lib/game-info'

  interface Props {
    id: GameType
    /** Outlines it as the chosen one */
    selected?: boolean
    onpick?: () => void
    /** Shown under the description */
    children?: Snippet
  }

  let { id, selected = false, onpick, children }: Props = $props()

  let game = $derived(gameInfo[id])
</script>

<svelte:element
  this={onpick ? 'button' : 'div'}
  type={onpick ? 'button' : undefined}
  role={onpick ? 'button' : undefined}
  class={['game', selected && 'selected']}
  aria-pressed={onpick ? selected : undefined}
  onclick={onpick}
>
  <span class="top">
    <img src={game.shot} alt="" />
    <span class="text">
      <strong><game.icon size={20} /> {game.name}</strong>
      <span>{game.about}</span>
    </span>
  </span>
  {@render children?.()}
</svelte:element>

<style>
  .game {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    padding: 0.75rem;
    border: 2px solid var(--line);
    border-radius: 1.25rem;
    background: var(--bg);
    text-align: left;
  }

  .selected {
    border-color: #fff;
  }

  .top {
    display: flex;
    align-items: flex-start;
    gap: 0.75rem;
  }

  img {
    flex: none;
    width: 6.5rem;
    /* The shape of the screenshots, so nothing is cut off */
    aspect-ratio: 39 / 64;
    object-fit: cover;
    border: 2px solid var(--line);
    border-radius: 1rem;
  }

  .text {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 0;
  }

  strong {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-family: var(--display);
  }

  .text > span {
    color: var(--muted);
    font-size: 0.875rem;
    line-height: 1.45;
  }

  /* A line sets what is added apart from the description */
  .game :global(dl) {
    padding-top: 0.75rem;
    border-top: 1px solid var(--line);
  }
</style>
