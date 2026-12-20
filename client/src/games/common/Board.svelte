<!-- The two halves of the screen that you tap -->
<script lang="ts">
  import Bomb from '@lucide/svelte/icons/bomb'
  import type { Color, Slot } from '../../../../shared/events.ts'
  import ColorIcon from '../../components/ColorIcon.svelte'
  import { ink } from '../../lib/ink'
  import type { Taps } from './taps.svelte'

  let { taps, colors }: { taps: Taps; colors: Color[] } = $props()

  const MINE_RED = '#ff453a'
  const find = (id: Slot) => colors.find((c) => c.id === id)
</script>

{#each [0, 1] as const as slot (slot)}
  {const shown = $derived(find(taps.visible(slot)))}
  {const mine = $derived(taps.visible(slot) === 'mine')}
  <button
    class={['slot', mine && 'mine']}
    aria-label={mine ? 'Mine' : (shown?.name ?? 'Empty')}
    style:background={shown?.hex}
    style:color={shown && ink(shown.id)}
    onpointerdown={(e) => taps.press(slot, e)}
  >
    {#if shown}
      <ColorIcon id={shown.id} size="min(45vw, 20dvh)" />
    {:else if mine}
      <Bomb size="min(45vw, 20dvh)" />
    {/if}
    {#if taps.bursts[slot]}
      {#key taps.bursts[slot].id}
        <span class="shards" aria-hidden="true">
          {#each taps.bursts[slot].shards as shard, i (i)}
            <span
              style:background="color-mix(in srgb, {find(taps.bursts[slot].color)?.hex ?? MINE_RED}, {shard.shade > 1 ? '#fff' : '#000'} {Math.abs(shard.shade - 1) * 70}%)"
              style:clip-path={shard.clip}
              style:transform-origin={shard.origin}
              style:--x="{shard.x}%"
              style:--y="{shard.y}%"
              style:--turn="{shard.turn}deg"
            ></span>
          {/each}
        </span>
      {/key}
    {/if}
  </button>
{/each}

<style>
  .slot {
    display: grid;
    place-items: center;
    min-height: 0;
    position: relative;
    flex: 1;
    border: 2px dashed var(--line);
    border-radius: 2rem;
    background: transparent;
    touch-action: none;
  }

  .slot:not([aria-label='Empty']) {
    border: 0;
  }

  .slot.mine {
    border: 4px solid #ff453a;
    background: #1c1c1e;
    color: #ff453a;
  }

  .shards {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }

  /* Each shard covers the whole slot and is clipped to its own shape */
  .shards span {
    position: absolute;
    inset: 0;
    border-radius: 2rem;
    animation: break 0.4s cubic-bezier(0.2, 0.6, 0.4, 1) forwards;
    will-change: transform, opacity;
  }

  @keyframes break {
    to {
      transform: translate(var(--x), var(--y)) rotate(var(--turn)) scale(0.7);
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shards {
      display: none;
    }
  }
</style>
