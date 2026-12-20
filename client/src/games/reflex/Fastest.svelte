<!-- Above the standings on a managing host's screen: who was quickest this round -->
<script lang="ts">
  import Zap from '@lucide/svelte/icons/zap'
  import { onMount } from 'svelte'
  import type { Lobby } from '../../../../shared/events.ts'
  import ColorBadge from '../../components/ColorBadge.svelte'
  import { session } from '../../lib/session.svelte'
  import { burst } from '../common/burst'

  let { lobby }: { lobby: Lobby } = $props()

  let reflex = $derived(lobby.reflex!)
  let winner = $derived(lobby.players.find((p) => p.id === reflex.winnerId))
  let color = $derived(session.colorOf(winner?.color ?? null))
  let banner: HTMLElement

  onMount(() => {
    if (color) burst(banner, [color.hex, '#ffffff', '#fdd835'])
  })
</script>

<div class="fastest" style:--color={color?.hex ?? 'var(--line)'} bind:this={banner} role="status">
  {#if winner}
    <ColorBadge {color} />
    <strong>{winner.name}</strong>
    <span><Zap size={20} fill="currentColor" />{((reflex.times[winner.id] ?? 0) / 1000).toFixed(3)}s</span>
  {:else}
    <strong>Nobody made it!</strong>
  {/if}
</div>

<style>
  .fastest {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 1.25rem;
    border: 3px solid var(--color);
    border-radius: 1.5rem;
    background: var(--surface);
    font-family: var(--display);
    font-size: 1.5rem;
    animation: slam 0.35s cubic-bezier(0.3, 1.6, 0.5, 1);
  }

  span {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    color: #fdd835;
  }

  @keyframes slam {
    from {
      scale: 1.5;
      opacity: 0;
    }
  }

  @media (orientation: landscape) and (min-width: 900px) and (min-height: 500px) {
    .fastest {
      width: min(100%, 40rem);
      margin-inline: auto;
      font-size: 2.5rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fastest {
      animation: none;
    }
  }
</style>
