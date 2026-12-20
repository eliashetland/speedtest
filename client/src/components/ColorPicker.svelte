<script lang="ts">
  import type { Lobby } from '../../../shared/events.ts'
  import { ink } from '../lib/ink'
  import { session } from '../lib/session.svelte'
  import ColorIcon from './ColorIcon.svelte'

  let { lobby }: { lobby: Lobby } = $props()
</script>

<h3>{lobby.teams ? 'Pick your team: same color, same team' : 'Pick your color'}</h3>
<div class="colors">
  {#each lobby.colors as color (color.id)}
    {const owners = $derived(lobby.players.filter((p) => p.color === color.id))}
    <button
      class="color"
      style:background={color.hex}
      style:color={ink(color.id)}
      aria-label={color.name}
      aria-pressed={session.me?.color === color.id}
      disabled={!session.connected || (!lobby.teams && owners.some((p) => !session.isMe(p.id)))}
      onclick={() => session.pickColor(color.id)}
    >
      <ColorIcon id={color.id} size={32} />
      {#if lobby.teams && owners.length}<span class="count">{owners.length}</span>{/if}
    </button>
  {/each}
</div>

<style>
  .colors {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem;
  }

  .count {
    position: absolute;
    top: 0.25rem;
    right: 0.5rem;
    font-size: 0.875rem;
    font-weight: 800;
  }

  .color {
    position: relative;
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
