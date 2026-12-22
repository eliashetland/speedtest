<!-- Targeted mode: tap a color to send the bomb to its player -->
<script lang="ts">
  import type { Player } from '../../../../shared/events.ts'
  import ColorIcon from '../../components/ColorIcon.svelte'
  import { ink } from '../../lib/ink'
  import { session } from '../../lib/session.svelte'

  let { players, onpick }: { players: Player[]; onpick: (playerId: string) => void } = $props()
</script>

<div class={['targets', players.length > 4 && 'many']}>
  {#each players as player, i (player.id)}
    {const color = $derived(session.colorOf(player.color))}
    {#if color}
      <button style:background={color.hex} style:color={ink(color.id)} style:animation-delay="{i * 60}ms" onpointerdown={() => onpick(player.id)}>
        <ColorIcon id={color.id} size={players.length > 4 ? 28 : 48} />
        <span>{player.name}</span>
      </button>
    {/if}
  {/each}
</div>

<style>
  .targets {
    display: grid;
    flex: 1;
    grid-template-columns: repeat(auto-fit, minmax(40%, 1fr));
    grid-auto-rows: 1fr;
    gap: 0.5rem;
    min-height: 0;
    overflow-y: auto;
  }

  .many {
    grid-template-columns: repeat(3, 1fr);
  }

  button {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-width: 0;
    min-height: 3.5rem;
    border: 0;
    border-radius: 1rem;
    font-weight: 700;
    touch-action: none;
    animation: pop 0.3s backwards cubic-bezier(0.3, 1.5, 0.5, 1);
  }

  button:active {
    scale: 0.94;
  }

  @keyframes pop {
    from {
      scale: 0.4;
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    button {
      animation: none;
    }
  }

  span {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 0 0.25rem;
  }
</style>
