<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import { ink } from '../lib/ink'
  import { session } from '../lib/session.svelte'
  import ColorIcon from './ColorIcon.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<h3>Pick your color</h3>
<div class="colors">
  {#each lobby.colors as color (color.id)}
    {const owner = $derived(lobby.players.find((p) => p.color === color.id))}
    <button
      class="color"
      style:background={color.hex}
      style:color={ink(color.id)}
      aria-label={color.name}
      aria-pressed={session.me?.color === color.id}
      disabled={!session.connected || (owner && !session.isMe(owner.id))}
      onclick={() => session.pickColor(color.id)}
    >
      <ColorIcon id={color.id} size={32} />
    </button>
  {/each}
</div>

<style>
  .colors {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
  }

  .color {
    display: grid;
    place-items: center;
    height: 3.75rem;
    border: 0;
    border-radius: 1rem;
  }

  .color:active:not(:disabled) {
    transform: scale(0.97);
  }

  .color[aria-pressed='true'] {
    outline: 3px solid #fff;
    outline-offset: 2px;
  }
</style>
